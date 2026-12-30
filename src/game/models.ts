import * as THREE from 'three';
import { ProceduralTexturePack } from './textures';

export interface ExplorerRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  ponytail: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
}

export function createExplorerCharacter(shadowBlob?: THREE.Texture): ExplorerRig {
  const root = new THREE.Group();

  // Contact shadow disc grounded at y=0.02
  if (shadowBlob) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({
        map: shadowBlob,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    root.add(sh);
  }

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc98f6b, roughness: 0.68, metalness: 0.05 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.8, metalness: 0.05 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0x1f5c43, roughness: 0.78, metalness: 0.04 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.85, metalness: 0.02 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.6, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b34b, roughness: 0.28, metalness: 0.88 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.82, metalness: 0.04 });

  const body = new THREE.Group();
  body.position.y = 0.92;
  root.add(body);

  // Torso tunic
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.34), tunicMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  body.add(torso);

  // Gold shoulder trim & belt buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.38), bootMat);
  belt.position.y = 0.04;
  body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.4), goldMat);
  buckle.position.y = 0.04;
  body.add(buckle);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18), goldMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.68;
  body.add(scarf);

  // Adventure backpack with rolled scroll
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.22), packMat);
  pack.position.set(0, 0.38, -0.25);
  pack.castShadow = true;
  body.add(pack);
  const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.46, 12), new THREE.MeshStandardMaterial({ color: 0xe6d5ad, roughness: 0.9 }));
  scroll.rotation.z = Math.PI / 2;
  scroll.position.set(0, 0.66, -0.26);
  body.add(scroll);

  // Head group
  const head = new THREE.Group();
  head.position.y = 0.92;
  body.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), skinMat);
  skull.castShadow = true;
  head.add(skull);

  // Hair cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.rotation.x = -0.15;
  hairCap.position.y = 0.02;
  head.add(hairCap);

  // Explorer headband
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.03, 8, 24), goldMat);
  band.rotation.x = Math.PI / 2 - 0.12;
  band.position.y = 0.08;
  head.add(band);

  // Ponytail flowing behind
  const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 10), hairMat);
  ponytail.position.set(0, -0.02, -0.29);
  ponytail.rotation.x = -0.65;
  head.add(ponytail);

  // Eyes facing forward (+Z)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161210 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
  eyeL.position.set(-0.08, 0.02, 0.21);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  head.add(eyeL, eyeR);

  // Arms
  const makeArm = (side: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(side * 0.37, 0.6, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.44, 10), tunicMat);
    upper.position.y = -0.2;
    upper.castShadow = true;
    g.add(upper);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), skinMat);
    hand.position.y = -0.45;
    g.add(hand);
    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.082, 0.14, 10), goldMat);
    bracer.position.y = -0.34;
    g.add(bracer);
    return g;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  body.add(leftArm, rightArm);

  // Legs
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(side * 0.16, 0.0, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.62, 10), pantsMat);
    thigh.position.y = -0.31;
    thigh.castShadow = true;
    g.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.32), bootMat);
    boot.position.set(0, -0.74, 0.05);
    boot.castShadow = true;
    g.add(boot);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.24), goldMat);
    trim.position.set(0, -0.62, 0.0);
    g.add(trim);
    return g;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  body.add(leftLeg, rightLeg);

  return { root, body, head, ponytail, leftArm, rightArm, leftLeg, rightLeg };
}

export function createGoldenCoin(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();
  const faceMat = new THREE.MeshStandardMaterial({
    map: textures.coinAlbedo,
    color: 0xffd369,
    metalness: 0.92,
    roughness: 0.22,
    emissive: 0x704808,
    emissiveIntensity: 0.35,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf0be59,
    metalness: 0.96,
    roughness: 0.18,
  });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20), faceMat);
  disc.rotation.x = Math.PI / 2;
  group.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 22), rimMat);
  group.add(rim);

  return group;
}

export interface TorchObject {
  group: THREE.Group;
  flameOuter: THREE.Mesh;
  flameInner: THREE.Mesh;
  phase: number;
}

export function createAncientTorch(height = 2.6): TorchObject {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c554a, roughness: 0.88, metalness: 0.04 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.45, metalness: 0.78 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.7), stoneMat);
  base.position.y = 0.175;
  group.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, height, 8), stoneMat);
  shaft.position.y = height / 2 + 0.25;
  group.add(shaft);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 0.34, 8), ironMat);
  bowl.position.y = height + 0.32;
  group.add(bowl);

  const ember = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6218 })
  );
  ember.position.y = height + 0.48;
  group.add(ember);

  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.82, 8),
    new THREE.MeshBasicMaterial({
      color: 0xff7b1f,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
  );
  flameOuter.position.y = height + 0.82;
  group.add(flameOuter);

  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.52, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffe484,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    })
  );
  flameInner.position.y = height + 0.68;
  group.add(flameInner);

  return { group, flameOuter, flameInner, phase: Math.random() * Math.PI * 2 };
}

export function createJungleTree(scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x422d1e, roughness: 0.92, metalness: 0.02 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x1d4726, roughness: 0.84, metalness: 0.02 });
  const leafMid = new THREE.MeshStandardMaterial({ color: 0x2b6633, roughness: 0.78, metalness: 0.02 });
  const leafLit = new THREE.MeshStandardMaterial({ color: 0x3f823f, roughness: 0.76, metalness: 0.02 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.58, 5.2, 7), barkMat);
  trunk.position.y = 2.6;
  trunk.rotation.z = (Math.random() - 0.5) * 0.08;
  trunk.castShadow = true;
  tree.add(trunk);

  // Flared roots
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * 2 * i) / 4 + Math.random() * 0.3;
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.4, 5), barkMat);
    root.position.set(Math.cos(a) * 0.48, 0.5, Math.sin(a) * 0.48);
    root.rotation.z = Math.cos(a) * 0.55;
    root.rotation.x = -Math.sin(a) * 0.55;
    tree.add(root);
  }

  // Layered canopies
  const clusters: [number, number, number, number, THREE.Material][] = [
    [0, 5.4, 0, 2.3, leafDark],
    [-1.2, 4.9, 0.5, 1.5, leafMid],
    [1.1, 5.1, -0.6, 1.6, leafMid],
    [0.1, 6.2, 0.2, 1.65, leafLit],
  ];
  for (const [x, y, z, r, mat] of clusters) {
    const dome = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    dome.position.set(x, y, z);
    dome.scale.y = 0.7;
    dome.castShadow = true;
    tree.add(dome);
  }

  tree.scale.setScalar(scale);
  return tree;
}

export function createGoldenIdol(): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4be49,
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.4,
    emissive: 0x6b4506,
    emissiveIntensity: 0.32,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x26d19a,
    emissive: 0x0f7554,
    emissiveIntensity: 1.2,
    roughness: 0.15,
    metalness: 0.2,
  });

  // Base lotus plinth
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 0.45, 8), goldMat);
  base.position.y = 0.225;
  group.add(base);

  // Body
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.35, 8), goldMat);
  torso.position.y = 1.1;
  group.add(torso);

  // Shoulders & arms folded
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 0.62), goldMat);
  shoulders.position.y = 1.62;
  group.add(shoulders);

  // Head
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), goldMat);
  head.position.y = 2.25;
  group.add(head);

  // Sunburst crown
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.08, 8, 20), goldMat);
  crown.position.y = 2.45;
  group.add(crown);

  // Emerald eyes
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), gemMat);
  eyeL.position.set(-0.18, 2.3, 0.46);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.18;
  group.add(eyeL, eyeR);

  // Chest gem
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), gemMat);
  chestGem.position.set(0, 1.28, 0.56);
  group.add(chestGem);

  return group;
}

export function createEducationTrophy(): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf2c155,
    metalness: 0.94,
    roughness: 0.2,
    emissive: 0x4f3204,
    emissiveIntensity: 0.25,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x26231e,
    roughness: 0.55,
    metalness: 0.3,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.28, 12), baseMat);
  plinth.position.y = 0.14;
  group.add(plinth);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.52, 12), goldMat);
  stem.position.y = 0.54;
  group.add(stem);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.2, 0.65, 16), goldMat);
  cup.position.y = 1.08;
  group.add(cup);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 24), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.4;
  group.add(rim);

  const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 14, Math.PI), goldMat);
  handleL.position.set(-0.4, 1.12, 0);
  handleL.rotation.z = Math.PI / 2;
  const handleR = handleL.clone();
  handleR.position.x = 0.4;
  handleR.rotation.z = -Math.PI / 2;
  group.add(handleL, handleR);

  return group;
}

export function createObstacleLow(textures: ProceduralTexturePack): THREE.Group {
  // Fallen carved barrier across 1 lane — JUMP OVER
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    bumpMap: textures.stoneBump,
    bumpScale: 0.08,
    color: 0x998772,
    roughness: 0.86,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe86b24,
    emissive: 0x8f2e08,
    emissiveIntensity: 0.65,
    roughness: 0.4,
    metalness: 0.5,
  });
  const block = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.86, 0.72), mat);
  block.position.y = 0.43;
  block.castShadow = true;
  g.add(block);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.76), trimMat);
  stripe.position.y = 0.8;
  g.add(stripe);

  return g;
}

export function createObstacleHigh(textures: ProceduralTexturePack): THREE.Group {
  // Hanging carved lintel beam — SLIDE UNDER
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    color: 0x735b43,
    roughness: 0.88,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf0be59,
    emissive: 0x8a5b0c,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.7,
  });

  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.0, 0.45), mat);
  pillarL.position.set(-1.12, 1.5, 0);
  const pillarR = pillarL.clone();
  pillarR.position.x = 1.12;
  g.add(pillarL, pillarR);

  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.15, 0.62), mat);
  beam.position.y = 2.02;
  beam.castShadow = true;
  g.add(beam);

  const warning = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.11, 0.68), trimMat);
  warning.position.y = 1.46;
  g.add(warning);

  return g;
}

export function createObstaclePillar(textures: ProceduralTexturePack): THREE.Group {
  // Tall crumbled temple monolith — DODGE LEFT OR RIGHT
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    bumpMap: textures.stoneBump,
    bumpScale: 0.08,
    color: 0x80796c,
    roughness: 0.86,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xe86b24,
    emissive: 0x9c3208,
    emissiveIntensity: 0.75,
    roughness: 0.35,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 1.4), mat);
  base.position.y = 0.225;
  g.add(base);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.75, 1.18), mat);
  shaft.position.y = 1.78;
  shaft.castShadow = true;
  g.add(shaft);

  const runeBand = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.16, 1.24), emberMat);
  runeBand.position.y = 1.3;
  g.add(runeBand);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 1.4), mat);
  cap.position.y = 3.22;
  g.add(cap);

  return g;
}
