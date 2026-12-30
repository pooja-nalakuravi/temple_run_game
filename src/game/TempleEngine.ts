import gsap from 'gsap';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SceneMode } from '../data/portfolioData';
import { templeAudio } from './audio';
import { buildAllChambers, ChamberCollection, InteractiveObjectMeta } from './chambers';
import {
  createAncientTorch,
  createExplorerCharacter,
  createGoldenCoin,
  createGoldenIdol,
  createJungleTree,
  createObstacleHigh,
  createObstacleLow,
  createObstaclePillar,
  ExplorerRig,
  TorchObject,
} from './models';
import { createProceduralTextures, ProceduralTexturePack } from './textures';

export interface GameHudSnapshot {
  score: number;
  coins: number;
  distance: number;
  speed: number;
  bestScore: number;
  isGameOver: boolean;
  isPaused: boolean;
}

export interface TempleEngineCallbacks {
  onHudUpdate: (snapshot: GameHudSnapshot) => void;
  onGameOver: (snapshot: GameHudSnapshot) => void;
  onInteractiveClick: (meta: InteractiveObjectMeta) => void;
  onWebglUnavailable: () => void;
  onReady: () => void;
}

const LANE_WIDTH = 2.4;
const TRACK_SEGMENT_LEN = 24;
const TRACK_SEGMENT_COUNT = 7;

interface ActiveObstacle {
  mesh: THREE.Group;
  type: 'low' | 'high' | 'pillar';
  lane: number; // -1, 0, 1
  z: number;
  hit: boolean;
}

interface ActiveCoin {
  mesh: THREE.Group;
  lane: number;
  z: number;
  y: number;
  collected: boolean;
  phase: number;
}

// Reusable scratch vectors (zero per-frame GC)
const _mouseNDC = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class TempleEngine {
  private container: HTMLElement;
  private callbacks: TempleEngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTexturePack;
  private chambers!: ChamberCollection;
  private isSoftwareGl = false;
  private isLowPowerMobile = false;
  private disposed = false;
  private frameId = 0;
  private clock = new THREE.Clock();

  // Scene mode & transition
  private mode: SceneMode = 'intro';
  private transitioningToRun = false;
  private camTween: gsap.core.Tween | null = null;
  private lookTween: gsap.core.Tween | null = null;
  private camBasePos = new THREE.Vector3(0, 4.8, 12.5);
  private camBaseLook = new THREE.Vector3(0, 3.0, -8);
  private camLookCurrent = new THREE.Vector3(0, 3.0, -8);
  private pointerParallax = new THREE.Vector2(0, 0);

  // Groups
  private introGroup = new THREE.Group();
  private runnerGroup = new THREE.Group();
  private introTorches: TorchObject[] = [];
  private introCoins: THREE.Group[] = [];
  private introIdol!: THREE.Group;
  private introHero!: ExplorerRig;
  private introVines: THREE.Mesh[] = [];
  private dustPoints!: THREE.Points;

  // Runner state
  private runnerHero!: ExplorerRig;
  private trackSegments: THREE.Group[] = [];
  private runnerTorches: TorchObject[] = [];
  private obstacles: ActiveObstacle[] = [];
  private coins: ActiveCoin[] = [];
  private obstacleLayer = new THREE.Group();
  private coinLayer = new THREE.Group();
  private targetLane = 0; // -1, 0, 1
  private playerX = 0;
  private playerY = 0;
  private playerVelY = 0;
  private isGrounded = true;
  private isSliding = false;
  private slideTimer = 0;
  private runPhase = 0;
  private stepAccum = 0;
  private distance = 0;
  private score = 0;
  private coinCount = 0;
  private bestScore = 0;
  private speed = 13.5;
  private spawnTimer = 0.8;
  private isPaused = false;
  private isGameOver = false;
  private hudThrottle = 0;

  // Lights
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private chamberPointLight!: THREE.PointLight;

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private lastHoverCheck = 0;
  private hoveredObject: THREE.Object3D | null = null;
  private touchStartX = 0;
  private touchStartY = 0;

  constructor(container: HTMLElement, callbacks: TempleEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    try {
      const savedBest = localStorage.getItem('pooja_temple_best_score');
      if (savedBest) this.bestScore = Number(savedBest) || 0;
    } catch {
      this.bestScore = 0;
    }

    const ok = this.init();
    if (!ok) {
      this.callbacks.onWebglUnavailable();
      return;
    }

    this.bindEvents();
    this.applySceneMode('intro', true);
    this.callbacks.onReady();
    this.tick();
  }

  private init(): boolean {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return false;

    this.isSoftwareGl = detectSoftwareGl();
    this.isLowPowerMobile =
      window.innerWidth < 768 || (navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 4 : false);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && !this.isLowPowerMobile,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.isLowPowerMobile ? 1.5 : 2)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x16241c);
    this.scene.fog = new THREE.FogExp2(0x16241c, 0.022);

    // Studio environment reflection for realistic burnished gold
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(width < 640 ? 64 : 54, width / height, 0.1, 200);
    this.camera.position.copy(this.camBasePos);
    this.camera.lookAt(this.camLookCurrent);

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());

    // 3-point warm/cool lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x9fc4b0, 0x3b2a19, 0.9);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe1a8, 2.3);
    this.keyLight.position.set(12, 22, 14);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = this.isLowPowerMobile ? 512 : 1024;
    this.keyLight.shadow.mapSize.height = this.isLowPowerMobile ? 512 : 1024;
    this.keyLight.shadow.camera.left = -22;
    this.keyLight.shadow.camera.right = 22;
    this.keyLight.shadow.camera.top = 22;
    this.keyLight.shadow.camera.bottom = -22;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 65;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x4eb890, 0.85);
    this.rimLight.position.set(-10, 8, -16);
    this.scene.add(this.rimLight);

    this.chamberPointLight = new THREE.PointLight(0xffb554, 14, 24, 1.5);
    this.chamberPointLight.position.set(0, 4.5, 2.5);
    this.scene.add(this.chamberPointLight);

    // Build scenes
    this.buildIntroScene();
    this.buildRunnerScene();
    this.buildAmbientParticles();
    this.chambers = buildAllChambers(this.textures);

    this.scene.add(this.introGroup);
    this.scene.add(this.runnerGroup);
    this.scene.add(this.chambers.about.group);
    this.scene.add(this.chambers.skills.group);
    this.scene.add(this.chambers.projects.group);
    this.scene.add(this.chambers.education.group);
    this.scene.add(this.chambers.certificates.group);
    this.scene.add(this.chambers.contact.group);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    return true;
  }

  private buildIntroScene(): void {
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.textures.stoneAlbedo,
      bumpMap: this.textures.stoneBump,
      bumpScale: 0.1,
      roughness: 0.86,
      metalness: 0.04,
    });
    const darkMossGround = new THREE.MeshStandardMaterial({
      color: 0x1a2e1f,
      roughness: 0.96,
    });

    // Extended natural ground plane disappearing into fog
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), darkMossGround);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    this.introGroup.add(ground);

    // Stone bridge causeway leading straight to temple archway
    const pathMat = new THREE.MeshStandardMaterial({
      map: this.textures.trackAlbedo,
      bumpMap: this.textures.trackBump,
      bumpScale: 0.06,
      roughness: 0.82,
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 36), pathMat);
    bridge.position.set(0, 0.2, 2);
    bridge.receiveShadow = true;
    this.introGroup.add(bridge);

    // Stepped ancient jungle temple pyramid
    const tierWidths = [26, 20, 15, 10.5];
    tierWidths.forEach((w, i) => {
      const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, 12 - i * 1.4), stoneMat);
      tier.position.set(0, 1.6 + i * 3.1, -18 - i * 1.2);
      tier.receiveShadow = true;
      tier.castShadow = true;
      this.introGroup.add(tier);
    });

    // Grand entrance portal columns & lintel
    const leftCol = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.6, 2.2), stoneMat);
    leftCol.position.set(-4.1, 3.8, -11.4);
    const rightCol = leftCol.clone();
    rightCol.position.x = 4.1;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.8, 2.6), stoneMat);
    lintel.position.set(0, 8.2, -11.4);
    const frieze = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.35, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xe6b34b, metalness: 0.88, roughness: 0.26 })
    );
    frieze.position.set(0, 7.25, -11.4);
    this.introGroup.add(leftCol, rightCol, lintel, frieze);

    // Golden treasure idol glowing in the temple archway distance
    this.introIdol = createGoldenIdol();
    this.introIdol.position.set(0, 1.1, -11.8);
    this.introIdol.scale.setScalar(1.18);
    this.introGroup.add(this.introIdol);

    const idolPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 2.4), stoneMat);
    idolPlinth.position.set(0, 0.55, -11.8);
    this.introGroup.add(idolPlinth);

    // Hero standing on the stone bridge facing the idol
    this.introHero = createExplorerCharacter(this.textures.shadowBlob);
    this.introHero.root.position.set(0, 0.45, 5.2);
    this.introHero.root.rotation.y = Math.PI;
    this.introGroup.add(this.introHero.root);

    // Flanking flaming torches along bridge
    [
      [-3.1, 5.5],
      [3.1, 5.5],
      [-3.1, -0.5],
      [3.1, -0.5],
      [-3.1, -6.5],
      [3.1, -6.5],
    ].forEach(([x, z]) => {
      const t = createAncientTorch(2.5);
      t.group.position.set(x, 0.45, z);
      this.introGroup.add(t.group);
      this.introTorches.push(t);
    });

    // Floating golden coins inviting the player forward
    for (let i = 0; i < 6; i++) {
      const coin = createGoldenCoin(this.textures);
      coin.position.set(Math.sin(i * 1.1) * 1.5, 1.9 + (i % 2) * 0.45, 2.4 - i * 1.9);
      this.introGroup.add(coin);
      this.introCoins.push(coin);
    }

    // Lush jungle trees framing both sides
    const treePositions: [number, number, number][] = [
      [-9.5, 4, 1.1],
      [10.2, 3, 1.15],
      [-11.8, -4, 1.35],
      [11.5, -5, 1.25],
      [-8.5, -9, 1.05],
      [8.8, -10, 1.08],
      [-15.5, -13, 1.55],
      [15.8, -12, 1.5],
      [-13.5, 8.5, 1.2],
      [13.5, 8.5, 1.2],
    ];
    treePositions.forEach(([x, z, sc]) => {
      const tree = createJungleTree(sc);
      tree.position.set(x, 0, z);
      this.introGroup.add(tree);
    });

    // Hanging swaying vines across top corners of archway
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x2f6b36, roughness: 0.85 });
    for (let i = 0; i < 6; i++) {
      const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 4.2 + (i % 3) * 1.1, 6), vineMat);
      const vx = i < 3 ? -4.8 + i * 0.9 : 2.9 + (i - 3) * 0.9;
      vine.position.set(vx, 6.2 - (i % 2) * 0.4, -10.2);
      this.introGroup.add(vine);
      this.introVines.push(vine);
    }
  }

  private buildRunnerScene(): void {
    const trackMat = new THREE.MeshStandardMaterial({
      map: this.textures.trackAlbedo,
      bumpMap: this.textures.trackBump,
      bumpScale: 0.06,
      roughness: 0.82,
      metalness: 0.04,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: this.textures.stoneAlbedo,
      roughness: 0.9,
    });

    // Seamless ground void below bridge
    const jungleFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 220),
      new THREE.MeshStandardMaterial({ color: 0x132418, roughness: 0.95 })
    );
    jungleFloor.rotation.x = -Math.PI / 2;
    jungleFloor.position.set(0, -1.6, -70);
    this.runnerGroup.add(jungleFloor);

    // Repeating track segments
    for (let i = 0; i < TRACK_SEGMENT_COUNT; i++) {
      const seg = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(LANE_WIDTH * 3 + 1.4, 0.6, TRACK_SEGMENT_LEN), trackMat);
      slab.position.y = -0.3;
      slab.receiveShadow = true;
      seg.add(slab);

      // Low carved stone guardrails
      [-1, 1].forEach((side) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, TRACK_SEGMENT_LEN), wallMat);
        rail.position.set(side * (LANE_WIDTH * 1.5 + 0.72), 0.35, 0);
        seg.add(rail);

        const torch = createAncientTorch(1.9);
        torch.group.position.set(side * (LANE_WIDTH * 1.5 + 0.95), 0.4, 0);
        seg.add(torch.group);
        this.runnerTorches.push(torch);

        const tree = createJungleTree(0.95 + (i % 3) * 0.14);
        tree.position.set(side * (8.5 + (i % 2) * 2.5), -1.6, (i % 2 === 0 ? -4 : 4));
        seg.add(tree);
      });

      // Overhead stone temple arch every other segment for dramatic depth
      if (i % 2 === 0) {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 1.1), wallMat);
        pL.position.set(-4.6, 3.1, -6);
        const pR = pL.clone();
        pR.position.x = 4.6;
        const archTop = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.0, 1.3), wallMat);
        archTop.position.set(0, 6.4, -6);
        seg.add(pL, pR, archTop);
      }

      seg.position.z = -i * TRACK_SEGMENT_LEN;
      this.runnerGroup.add(seg);
      this.trackSegments.push(seg);
    }

    this.runnerHero = createExplorerCharacter(this.textures.shadowBlob);
    this.runnerHero.root.position.set(0, 0, 0);
    this.runnerHero.root.rotation.y = Math.PI; // Facing away down -Z track
    this.runnerGroup.add(this.runnerHero.root);

    this.runnerGroup.add(this.obstacleLayer);
    this.runnerGroup.add(this.coinLayer);
    this.runnerGroup.visible = false;
  }

  private buildAmbientParticles(): void {
    const count = this.isLowPowerMobile ? 90 : 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = Math.random() * 10 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32 - 4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.particleGlow,
      color: 0xffd078,
      size: 0.28,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  private tweenCameraTo(
    pos: [number, number, number],
    look: [number, number, number],
    duration = 1.05,
    ease = 'power3.inOut',
    onComplete?: () => void
  ): void {
    if (this.camTween) this.camTween.kill();
    if (this.lookTween) this.lookTween.kill();

    this.camBasePos.set(pos[0], pos[1], pos[2]);
    this.camBaseLook.set(look[0], look[1], look[2]);

    if (duration <= 0) {
      this.camera.position.copy(this.camBasePos);
      this.camLookCurrent.copy(this.camBaseLook);
      this.camera.lookAt(this.camLookCurrent);
      onComplete?.();
      return;
    }

    this.camTween = gsap.to(this.camera.position, {
      x: pos[0],
      y: pos[1],
      z: pos[2],
      duration,
      ease,
      onComplete,
    });
    this.lookTween = gsap.to(this.camLookCurrent, {
      x: look[0],
      y: look[1],
      z: look[2],
      duration,
      ease,
    });
  }

  public setMode(newMode: SceneMode): void {
    if (newMode === this.mode && newMode !== 'playing') return;
    this.applySceneMode(newMode, false);
  }

  private applySceneMode(newMode: SceneMode, instant: boolean): void {
    this.mode = newMode;
    this.transitioningToRun = false;

    // Toggle scene group visibility
    this.introGroup.visible = newMode === 'intro';
    this.runnerGroup.visible = newMode === 'playing';
    this.chambers.about.group.visible = newMode === 'about';
    this.chambers.skills.group.visible = newMode === 'skills';
    this.chambers.projects.group.visible = newMode === 'projects';
    this.chambers.education.group.visible = newMode === 'education';
    this.chambers.certificates.group.visible = newMode === 'certificates';
    this.chambers.contact.group.visible = newMode === 'contact';

    const dur = instant ? 0 : 1.0;

    switch (newMode) {
      case 'intro':
        this.scene.background = new THREE.Color(0x16241c);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x16241c);
        (this.scene.fog as THREE.FogExp2).density = 0.022;
        this.chamberPointLight.color.setHex(0xffb554);
        this.chamberPointLight.intensity = 14;
        this.chamberPointLight.position.set(0, 4.5, -9);
        this.tweenCameraTo([0, 4.8, 12.2], [0, 3.1, -9.5], dur);
        break;
      case 'playing':
        this.scene.background = new THREE.Color(0x1b2e22);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x1b2e22);
        (this.scene.fog as THREE.FogExp2).density = 0.018;
        this.chamberPointLight.color.setHex(0xffbe66);
        this.chamberPointLight.intensity = 10;
        this.chamberPointLight.position.set(0, 4.5, -4);
        this.resetRun();
        this.tweenCameraTo([0, 4.9, 8.2], [0, 1.8, -12], instant ? 0 : 0.75);
        break;
      case 'about':
        this.scene.background = new THREE.Color(0x121d17);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x121d17);
        (this.scene.fog as THREE.FogExp2).density = 0.032;
        this.chamberPointLight.color.setHex(0xffc96b);
        this.chamberPointLight.intensity = 18;
        this.chamberPointLight.position.set(-1.5, 4.5, 3);
        this.tweenCameraTo([1.2, 3.1, 8.4], [-1.2, 2.0, 0], dur);
        break;
      case 'skills':
        this.scene.background = new THREE.Color(0x1a1a12);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x1a1a12);
        (this.scene.fog as THREE.FogExp2).density = 0.028;
        this.chamberPointLight.color.setHex(0xffca54);
        this.chamberPointLight.intensity = 22;
        this.chamberPointLight.position.set(0, 5.2, 2.5);
        this.tweenCameraTo([0, 3.4, 9.2], [0, 2.3, -2.6], dur);
        break;
      case 'projects':
        this.scene.background = new THREE.Color(0x1a1510);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x1a1510);
        (this.scene.fog as THREE.FogExp2).density = 0.028;
        this.chamberPointLight.color.setHex(0xffb862);
        this.chamberPointLight.intensity = 20;
        this.chamberPointLight.position.set(0, 4.8, 3.2);
        this.tweenCameraTo([0, 3.0, 8.8], [0, 2.2, -1.2], dur);
        break;
      case 'education':
        this.scene.background = new THREE.Color(0x101c1a);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x101c1a);
        (this.scene.fog as THREE.FogExp2).density = 0.028;
        this.chamberPointLight.color.setHex(0x52e0b0);
        this.chamberPointLight.intensity = 18;
        this.chamberPointLight.position.set(0, 4.5, 2.8);
        this.tweenCameraTo([0, 3.6, 8.8], [0, 2.0, -1.5], dur);
        break;
      case 'certificates':
        this.scene.background = new THREE.Color(0x1b1912);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x1b1912);
        (this.scene.fog as THREE.FogExp2).density = 0.028;
        this.chamberPointLight.color.setHex(0xffcf6e);
        this.chamberPointLight.intensity = 20;
        this.chamberPointLight.position.set(0, 4.6, 3.0);
        this.tweenCameraTo([0, 2.9, 8.2], [0, 2.3, -2.5], dur);
        break;
      case 'contact':
        this.scene.background = new THREE.Color(0x0f1f1a);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x0f1f1a);
        (this.scene.fog as THREE.FogExp2).density = 0.025;
        this.chamberPointLight.color.setHex(0x50e0ac);
        this.chamberPointLight.intensity = 22;
        this.chamberPointLight.position.set(0, 3.6, -1.2);
        this.tweenCameraTo([0, 3.2, 8.6], [0, 2.8, -3.2], dur);
        break;
    }
  }

  public startAdventureTransition(onArrived: () => void): void {
    if (this.transitioningToRun) return;
    this.transitioningToRun = true;
    templeAudio.unlock();
    templeAudio.playLevelChime();

    // Cinematic zoom straight into the temple entrance before launching runner gameplay
    this.tweenCameraTo([0, 2.5, -5.5], [0, 2.3, -12], 0.95, 'power2.in', () => {
      this.transitioningToRun = false;
      this.applySceneMode('playing', true);
      onArrived();
    });
  }

  private clearRunEntities(): void {
    this.obstacles.forEach((o) => this.obstacleLayer.remove(o.mesh));
    this.coins.forEach((c) => this.coinLayer.remove(c.mesh));
    this.obstacles = [];
    this.coins = [];
  }

  public resetRun(): void {
    this.clearRunEntities();
    this.targetLane = 0;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.runPhase = 0;
    this.stepAccum = 0;
    this.distance = 0;
    this.score = 0;
    this.coinCount = 0;
    this.speed = 13.5;
    this.spawnTimer = 0.7;
    this.isPaused = false;
    this.isGameOver = false;

    this.runnerHero.root.position.set(0, 0, 0);
    this.runnerHero.body.scale.set(1, 1, 1);
    this.runnerHero.body.rotation.set(0, 0, 0);

    // Reset track segments
    this.trackSegments.forEach((seg, i) => {
      seg.position.z = -i * TRACK_SEGMENT_LEN;
    });

    // Seed initial welcoming coin line so gameplay feels alive instantly
    for (let i = 0; i < 6; i++) {
      this.spawnCoin(0, -14 - i * 2.4, 1.15);
    }

    this.emitHud();
  }

  public setPaused(paused: boolean): void {
    if (this.mode !== 'playing' || this.isGameOver) return;
    this.isPaused = paused;
    this.emitHud();
  }

  public moveLane(delta: -1 | 1): void {
    if (this.mode !== 'playing' || this.isPaused || this.isGameOver) return;
    const next = THREE.MathUtils.clamp(this.targetLane + delta, -1, 1);
    if (next !== this.targetLane) {
      this.targetLane = next;
      templeAudio.playClick();
    }
  }

  public jump(): void {
    if (this.mode !== 'playing' || this.isPaused || this.isGameOver) return;
    if (this.isGrounded) {
      this.playerVelY = 12.6;
      this.isGrounded = false;
      this.isSliding = false;
      this.slideTimer = 0;
      templeAudio.playJump();
    }
  }

  public slide(): void {
    if (this.mode !== 'playing' || this.isPaused || this.isGameOver) return;
    if (!this.isSliding) {
      this.isSliding = true;
      this.slideTimer = 0.68;
      if (!this.isGrounded) {
        this.playerVelY = Math.min(this.playerVelY, -16);
      }
      templeAudio.playSlide();
    }
  }

  private spawnCoin(lane: number, z: number, y: number): void {
    const mesh = createGoldenCoin(this.textures);
    mesh.position.set(lane * LANE_WIDTH, y, z);
    this.coinLayer.add(mesh);
    this.coins.push({
      mesh,
      lane,
      z,
      y,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private spawnPattern(): void {
    const spawnZ = -102;
    const roll = Math.random();
    const lane = Math.floor(Math.random() * 3) - 1;

    if (roll < 0.36) {
      // Low barrier with jump-arc coin trail
      const mesh = createObstacleLow(this.textures);
      mesh.position.set(lane * LANE_WIDTH, 0, spawnZ);
      this.obstacleLayer.add(mesh);
      this.obstacles.push({ mesh, type: 'low', lane, z: spawnZ, hit: false });
      for (let i = -1; i <= 1; i++) {
        this.spawnCoin(lane, spawnZ + i * 2.1, i === 0 ? 2.45 : 1.45);
      }
    } else if (roll < 0.66) {
      // High lintel beam — slide under for bonus coins
      const mesh = createObstacleHigh(this.textures);
      mesh.position.set(lane * LANE_WIDTH, 0, spawnZ);
      this.obstacleLayer.add(mesh);
      this.obstacles.push({ mesh, type: 'high', lane, z: spawnZ, hit: false });
      for (let i = -1; i <= 1; i++) {
        this.spawnCoin(lane, spawnZ + i * 2.0, 0.72);
      }
    } else {
      // Tall pillar blocking 1 or 2 lanes with clear open escape lane
      const openLane = Math.floor(Math.random() * 3) - 1;
      const lanes = [-1, 0, 1].filter((l) => l !== openLane);
      const count = this.distance > 120 && Math.random() < 0.45 ? 2 : 1;
      lanes.slice(0, count).forEach((l) => {
        const mesh = createObstaclePillar(this.textures);
        mesh.position.set(l * LANE_WIDTH, 0, spawnZ);
        this.obstacleLayer.add(mesh);
        this.obstacles.push({ mesh, type: 'pillar', lane: l, z: spawnZ, hit: false });
      });
      // Safe trail of coins in open lane
      for (let i = 0; i < 4; i++) {
        this.spawnCoin(openLane, spawnZ - 4 + i * 2.4, 1.15);
      }
    }
  }

  private emitHud(): void {
    this.callbacks.onHudUpdate({
      score: Math.floor(this.score),
      coins: this.coinCount,
      distance: Math.floor(this.distance),
      speed: Math.round(this.speed),
      bestScore: this.bestScore,
      isGameOver: this.isGameOver,
      isPaused: this.isPaused,
    });
  }

  private triggerGameOver(): void {
    if (this.isGameOver) return;
    this.isGameOver = true;
    const finalScore = Math.floor(this.score);
    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
      try {
        localStorage.setItem('pooja_temple_best_score', String(this.bestScore));
      } catch {
        // Ignore storage restrictions
      }
    }
    templeAudio.playGameOver();
    const snap: GameHudSnapshot = {
      score: finalScore,
      coins: this.coinCount,
      distance: Math.floor(this.distance),
      speed: Math.round(this.speed),
      bestScore: this.bestScore,
      isGameOver: true,
      isPaused: false,
    };
    this.callbacks.onGameOver(snap);
  }

  private updateTorchFlicker(torches: TorchObject[], elapsed: number): void {
    for (let i = 0; i < torches.length; i++) {
      const t = torches[i];
      const f = 0.88 + Math.sin(elapsed * 14 + t.phase) * 0.14 + Math.cos(elapsed * 21 + t.phase) * 0.08;
      t.flameOuter.scale.set(0.95 + (f - 0.88) * 0.5, f, 0.95 + (f - 0.88) * 0.5);
      t.flameInner.scale.set(1, 0.92 + Math.sin(elapsed * 18 + t.phase) * 0.18, 1);
    }
  }

  private updateRunner(dt: number, elapsed: number): void {
    if (this.isPaused || this.isGameOver) return;

    this.speed = Math.min(28, 13.5 + this.distance * 0.014);
    const stepZ = this.speed * dt;
    this.distance += stepZ;
    this.score += stepZ * 1.4;

    // Recycle track segments smoothly
    for (let i = 0; i < this.trackSegments.length; i++) {
      const seg = this.trackSegments[i];
      seg.position.z += stepZ;
      if (seg.position.z > TRACK_SEGMENT_LEN) {
        seg.position.z -= TRACK_SEGMENT_LEN * TRACK_SEGMENT_COUNT;
      }
    }

    // Horizontal lane movement & banking tilt
    const targetX = this.targetLane * LANE_WIDTH;
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.damp(this.playerX, targetX, 13, dt);
    const lateralVel = (this.playerX - prevX) / Math.max(dt, 0.001);

    // Jump physics
    if (!this.isGrounded) {
      this.playerVelY -= 32 * dt;
      this.playerY += this.playerVelY * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVelY = 0;
        this.isGrounded = true;
      }
    }

    // Slide timer
    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    this.runnerHero.root.position.set(this.playerX, this.playerY, 0);
    this.runnerHero.body.rotation.z = THREE.MathUtils.damp(
      this.runnerHero.body.rotation.z,
      THREE.MathUtils.clamp(-lateralVel * 0.035, -0.32, 0.32),
      10,
      dt
    );

    // Articulated runner animation
    if (this.isSliding) {
      this.runnerHero.body.scale.y = THREE.MathUtils.damp(this.runnerHero.body.scale.y, 0.56, 16, dt);
      this.runnerHero.body.rotation.x = THREE.MathUtils.damp(this.runnerHero.body.rotation.x, 0.55, 16, dt);
    } else if (!this.isGrounded) {
      this.runnerHero.body.scale.y = THREE.MathUtils.damp(this.runnerHero.body.scale.y, 1.0, 12, dt);
      this.runnerHero.body.rotation.x = THREE.MathUtils.damp(this.runnerHero.body.rotation.x, -0.18, 10, dt);
      this.runnerHero.leftLeg.rotation.x = -0.6;
      this.runnerHero.rightLeg.rotation.x = 0.5;
      this.runnerHero.leftArm.rotation.x = -0.7;
      this.runnerHero.rightArm.rotation.x = -0.7;
    } else {
      this.runnerHero.body.scale.y = THREE.MathUtils.damp(this.runnerHero.body.scale.y, 1.0, 14, dt);
      this.runnerHero.body.rotation.x = THREE.MathUtils.damp(this.runnerHero.body.rotation.x, -0.1, 10, dt);
      this.runPhase += dt * (this.speed * 0.85);
      const swing = Math.sin(this.runPhase) * 0.9;
      this.runnerHero.leftLeg.rotation.x = swing;
      this.runnerHero.rightLeg.rotation.x = -swing;
      this.runnerHero.leftArm.rotation.x = -swing * 0.85;
      this.runnerHero.rightArm.rotation.x = swing * 0.85;
      this.runnerHero.body.position.y = 0.92 + Math.abs(Math.cos(this.runPhase)) * 0.14;
      this.runnerHero.ponytail.rotation.x = -0.72 + Math.sin(this.runPhase * 2) * 0.22;

      this.stepAccum += dt * (this.speed * 0.26);
      if (this.stepAccum >= 1) {
        this.stepAccum -= 1;
        templeAudio.playFootstep();
      }
    }

    // Spawn obstacles & coins
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnPattern();
      const baseGap = THREE.MathUtils.clamp(1.65 - this.distance * 0.0012, 0.95, 1.65);
      this.spawnTimer = baseGap;
    }

    // Update coins & check pickup
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.z += stepZ;
      c.mesh.position.z = c.z;
      c.mesh.rotation.y = elapsed * 3.1 + c.phase;
      c.mesh.position.y = c.y + Math.sin(elapsed * 4 + c.phase) * 0.12;

      if (!c.collected && Math.abs(c.z) < 1.15 && Math.abs(c.mesh.position.x - this.playerX) < 1.15) {
        const dy = Math.abs(c.mesh.position.y - (this.playerY + (this.isSliding ? 0.55 : 1.05)));
        if (dy < 1.25) {
          c.collected = true;
          this.coinCount += 1;
          this.score += 25;
          templeAudio.playCoin();
          this.coinLayer.remove(c.mesh);
          this.coins.splice(i, 1);
          continue;
        }
      }

      if (c.z > 10) {
        this.coinLayer.remove(c.mesh);
        this.coins.splice(i, 1);
      }
    }

    // Update obstacles & collision check
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.z += stepZ;
      o.mesh.position.z = o.z;

      if (!o.hit && Math.abs(o.z) < 0.78 && Math.abs(o.mesh.position.x - this.playerX) < 1.18) {
        let collided = false;
        if (o.type === 'low') {
          collided = this.playerY < 0.72;
        } else if (o.type === 'high') {
          collided = !this.isSliding;
        } else {
          collided = true;
        }
        if (collided) {
          o.hit = true;
          this.triggerGameOver();
          break;
        }
      }

      if (o.z > 12) {
        this.obstacleLayer.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Dynamic chase camera with subtle lateral follow
    if (!this.camTween || !this.camTween.isActive()) {
      const desiredX = this.playerX * 0.52;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desiredX, 6, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 4.9 + this.playerY * 0.28, 6, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 8.2, 6, dt);
      _targetLook.set(this.playerX * 0.35, 1.85 + this.playerY * 0.15, -12);
      this.camera.lookAt(_targetLook);
    }

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.08) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  }

  private animateChambers(elapsed: number): void {
    if (this.mode === 'about') {
      this.chambers.about.avatar.body.position.y = 0.92 + Math.sin(elapsed * 2.2) * 0.04;
      this.chambers.about.avatar.head.rotation.y = Math.sin(elapsed * 0.8) * 0.14;
      this.chambers.about.rings[0].rotation.z = elapsed * 0.35;
      this.chambers.about.rings[1].rotation.x = 0.7 + Math.sin(elapsed * 0.45) * 0.22;
      this.chambers.about.rings[1].rotation.y = elapsed * -0.28;
      this.updateTorchFlicker(this.chambers.about.torches, elapsed);
    } else if (this.mode === 'skills') {
      this.chambers.skills.coins.forEach((c) => {
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 2.1 + c.phase) * 0.16;
        c.mesh.rotation.y = Math.sin(elapsed * 0.9 + c.phase) * 0.32;
      });
      this.updateTorchFlicker(this.chambers.skills.torches, elapsed);
    } else if (this.mode === 'projects') {
      this.chambers.projects.books.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.9 + b.phase) * 0.18;
        b.mesh.rotation.y = Math.sin(elapsed * 0.75 + b.phase) * 0.26;
        b.halo.rotation.z = elapsed * 0.9;
      });
      this.updateTorchFlicker(this.chambers.projects.torches, elapsed);
    } else if (this.mode === 'education') {
      this.chambers.education.trophies.forEach((t) => {
        t.mesh.position.y = t.baseY + Math.sin(elapsed * 2.0 + t.phase) * 0.12;
        t.mesh.rotation.y = elapsed * 0.65 + t.phase;
      });
      this.chambers.education.glowStrips.forEach((g, idx) => {
        const mat = g.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.95 + Math.sin(elapsed * 2.5 + idx) * 0.35;
      });
    } else if (this.mode === 'certificates') {
      this.chambers.certificates.cards.forEach((card) => {
        card.mesh.position.y = card.baseY + Math.sin(elapsed * 1.6 + card.phase) * 0.12;
      });
      this.updateTorchFlicker(this.chambers.certificates.torches, elapsed);
    } else if (this.mode === 'contact') {
      this.chambers.contact.portalInner.rotation.z = -elapsed * 0.7;
      this.chambers.contact.portalRing.rotation.z = elapsed * 0.25;
      this.updateTorchFlicker(this.chambers.contact.torches, elapsed);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Gentle floating embers / dust motes
    const posAttr = this.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + dt * 0.35;
      if (y > 10.5) y = 0.4;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    if (this.mode === 'intro') {
      this.introIdol.rotation.y = Math.sin(elapsed * 0.55) * 0.28;
      this.introIdol.position.y = 1.1 + Math.sin(elapsed * 1.8) * 0.08;
      this.introCoins.forEach((coin, i) => {
        coin.rotation.y = elapsed * 2.4 + i * 0.6;
        coin.position.y = 1.9 + (i % 2) * 0.4 + Math.sin(elapsed * 2.5 + i) * 0.14;
      });
      this.introHero.body.position.y = 0.92 + Math.sin(elapsed * 2.1) * 0.035;
      this.introVines.forEach((v, i) => {
        v.rotation.z = Math.sin(elapsed * 1.2 + i) * 0.06;
      });
      this.updateTorchFlicker(this.introTorches, elapsed);
    } else if (this.mode === 'playing') {
      this.updateTorchFlicker(this.runnerTorches, elapsed);
      this.updateRunner(dt, elapsed);
    } else {
      this.animateChambers(elapsed);
    }

    // Subtle mouse-follow parallax in non-runner views when no tween is running
    if (this.mode !== 'playing' && (!this.camTween || !this.camTween.isActive())) {
      _targetCamPos.set(
        this.camBasePos.x + this.pointerParallax.x * 0.85,
        this.camBasePos.y + this.pointerParallax.y * 0.38,
        this.camBasePos.z
      );
      this.camera.position.lerp(_targetCamPos, 1 - Math.exp(-3.5 * dt));
      this.camera.lookAt(this.camLookCurrent);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private getActiveClickables(): THREE.Object3D[] {
    if (this.mode === 'intro' || this.mode === 'playing') return [];
    const groupMap: Record<string, THREE.Group> = {
      about: this.chambers.about.group,
      skills: this.chambers.skills.group,
      projects: this.chambers.projects.group,
      education: this.chambers.education.group,
      certificates: this.chambers.certificates.group,
      contact: this.chambers.contact.group,
    };
    const activeGroup = groupMap[this.mode];
    if (!activeGroup) return [];
    return this.chambers.clickables.filter((obj) => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur === activeGroup) return true;
        cur = cur.parent;
      }
      return false;
    });
  }

  private updateMouseNDC(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handleResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.fov = width < 640 ? 64 : 54;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.updateMouseNDC(e.clientX, e.clientY);
    this.pointerParallax.set(_mouseNDC.x, _mouseNDC.y);

    if (this.mode === 'intro' || this.mode === 'playing') {
      if (this.hoveredObject) {
        this.hoveredObject = null;
        this.renderer.domElement.style.cursor = 'default';
      }
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverCheck < 55) return;
    this.lastHoverCheck = now;

    this.raycaster.setFromCamera(_mouseNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.getActiveClickables(), false);
    if (hits.length > 0) {
      this.hoveredObject = hits[0].object;
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.hoveredObject = null;
      this.renderer.domElement.style.cursor = 'default';
    }
  };

  private handleClick = (e: MouseEvent): void => {
    if (this.mode === 'intro' || this.mode === 'playing') return;
    this.updateMouseNDC(e.clientX, e.clientY);
    this.raycaster.setFromCamera(_mouseNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.getActiveClickables(), false);
    if (hits.length > 0) {
      const meta = hits[0].object.userData.interactive as InteractiveObjectMeta | undefined;
      if (meta) {
        templeAudio.playClick();
        this.callbacks.onInteractiveClick(meta);
      }
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.mode !== 'playing') return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.moveLane(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.moveLane(1);
        break;
      case 'ArrowUp':
      case 'Space':
      case 'KeyW':
        this.jump();
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.slide();
        break;
      case 'KeyP':
        this.setPaused(!this.isPaused);
        break;
    }
  };

  private handleTouchStart = (e: TouchEvent): void => {
    if (e.touches.length === 1) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
    }
  };

  private handleTouchEnd = (e: TouchEvent): void => {
    if (this.mode !== 'playing' || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    const dy = e.changedTouches[0].clientY - this.touchStartY;
    const threshold = 28;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      this.moveLane(dx > 0 ? 1 : -1);
    } else {
      if (dy < 0) this.jump();
      else this.slide();
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onWebglUnavailable();
  };

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('click', this.handleClick);
    canvas.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    canvas.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    if (this.camTween) this.camTween.kill();
    if (this.lookTween) this.lookTween.kill();

    const canvas = this.renderer.domElement;
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('click', this.handleClick);
    canvas.removeEventListener('touchstart', this.handleTouchStart);
    canvas.removeEventListener('touchend', this.handleTouchEnd);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);

    this.textures.dispose();
    this.chambers.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
