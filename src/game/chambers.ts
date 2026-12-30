import * as THREE from 'three';
import {
  CERTIFICATES_LIST,
  EDUCATION_LIST,
  PROJECTS_LIST,
  SKILLS_LIST,
} from '../data/portfolioData';
import {
  createAncientTorch,
  createEducationTrophy,
  createExplorerCharacter,
  ExplorerRig,
  TorchObject,
} from './models';
import {
  createBookCoverTexture,
  createCertificateCardTexture,
  createSkillBadgeTexture,
  ProceduralTexturePack,
} from './textures';

export interface InteractiveObjectMeta {
  type: 'skill' | 'project' | 'education' | 'certificate' | 'portal';
  id: string;
}

export interface ChamberCollection {
  about: { group: THREE.Group; avatar: ExplorerRig; rings: THREE.Mesh[]; torches: TorchObject[] };
  skills: {
    group: THREE.Group;
    coins: { mesh: THREE.Group; baseY: number; phase: number; id: string }[];
    torches: TorchObject[];
  };
  projects: {
    group: THREE.Group;
    books: { mesh: THREE.Group; baseY: number; phase: number; halo: THREE.Mesh; id: string }[];
    torches: TorchObject[];
  };
  education: {
    group: THREE.Group;
    trophies: { mesh: THREE.Group; baseY: number; phase: number; id: string }[];
    glowStrips: THREE.Mesh[];
  };
  certificates: {
    group: THREE.Group;
    cards: { mesh: THREE.Group; baseY: number; phase: number; id: string }[];
    torches: TorchObject[];
  };
  contact: {
    group: THREE.Group;
    portalInner: THREE.Mesh;
    portalRing: THREE.Mesh;
    torches: TorchObject[];
  };
  clickables: THREE.Object3D[];
  dispose: () => void;
}

function registerClickable(
  mesh: THREE.Object3D,
  meta: InteractiveObjectMeta,
  clickables: THREE.Object3D[]
): void {
  mesh.userData.interactive = meta;
  clickables.push(mesh);
}

export function buildAllChambers(textures: ProceduralTexturePack): ChamberCollection {
  const clickables: THREE.Object3D[] = [];
  const localTextures: THREE.Texture[] = [];

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    bumpMap: textures.stoneBump,
    bumpScale: 0.08,
    roughness: 0.86,
    metalness: 0.04,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6b34b,
    metalness: 0.92,
    roughness: 0.22,
  });
  const darkFloorMat = new THREE.MeshStandardMaterial({
    color: 0x1b241f,
    roughness: 0.62,
    metalness: 0.14,
  });

  // ------------------------------------------------------------------
  // LEVEL 1: ABOUT ME — Mysterious Temple Chamber
  // ------------------------------------------------------------------
  const aboutGroup = new THREE.Group();
  const aboutFloor = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.5, 0.4, 32), darkFloorMat);
  aboutFloor.position.y = -0.2;
  aboutFloor.receiveShadow = true;
  aboutGroup.add(aboutFloor);

  const mandala = new THREE.Mesh(
    new THREE.CircleGeometry(6.2, 40),
    new THREE.MeshStandardMaterial({
      map: textures.mandalaMap,
      roughness: 0.45,
      metalness: 0.4,
      emissive: 0x4f3910,
      emissiveIntensity: 0.38,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  mandala.rotation.x = -Math.PI / 2;
  mandala.position.y = 0.02;
  aboutGroup.add(mandala);

  // Pedestal for Pooja's avatar
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 0.55, 8), stoneMat);
  pedestal.position.set(-2.3, 0.275, 0.2);
  pedestal.receiveShadow = true;
  aboutGroup.add(pedestal);
  const pedTrim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.07, 8, 24), goldMat);
  pedTrim.rotation.x = Math.PI / 2;
  pedTrim.position.set(-2.3, 0.55, 0.2);
  aboutGroup.add(pedTrim);

  const aboutAvatar = createExplorerCharacter(textures.shadowBlob);
  aboutAvatar.root.position.set(-2.3, 0.55, 0.2);
  aboutAvatar.root.scale.setScalar(1.38);
  aboutAvatar.root.rotation.y = 0.38;
  aboutGroup.add(aboutAvatar.root);

  // Orbiting ancient rune rings around avatar
  const aboutRings: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.15 + i * 0.45, 0.045, 10, 48),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? 0xf0be59 : 0x4cd19b,
        emissive: i === 0 ? 0x7d530e : 0x165e41,
        emissiveIntensity: 0.75,
        metalness: 0.8,
        roughness: 0.25,
      })
    );
    ring.position.set(-2.3, 2.05, 0.2);
    ring.rotation.set(i === 0 ? 1.25 : 0.7, 0.2 * i, 0);
    aboutGroup.add(ring);
    aboutRings.push(ring);
  }

  // Surrounding stone columns
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.7, 9, 10), stoneMat);
    col.position.set(Math.cos(a) * 9.5, 4.5, Math.sin(a) * 9.5);
    aboutGroup.add(col);
  }

  const aboutTorches: TorchObject[] = [];
  [
    [-5.6, -2.5],
    [0.8, -3.5],
    [-5.4, 3.2],
  ].forEach(([x, z]) => {
    const t = createAncientTorch(2.5);
    t.group.position.set(x, 0, z);
    aboutGroup.add(t.group);
    aboutTorches.push(t);
  });

  // ------------------------------------------------------------------
  // LEVEL 2: MY SKILLS — Magical Golden Treasure Room
  // ------------------------------------------------------------------
  const skillsGroup = new THREE.Group();
  const skillsFloor = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.5, 0.4, 32), darkFloorMat);
  skillsFloor.position.y = -0.2;
  skillsFloor.receiveShadow = true;
  skillsGroup.add(skillsFloor);

  // Treasure mounds on floor edges
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6 + 0.3;
    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 0.75, 10),
      new THREE.MeshStandardMaterial({ color: 0xe3a834, metalness: 0.9, roughness: 0.28 })
    );
    mound.position.set(Math.cos(a) * 8.2, 0.32, Math.sin(a) * 8.2 - 1);
    skillsGroup.add(mound);
  }

  // Central treasure altar
  const altar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 1.5), stoneMat);
  altar.position.set(0, 0.375, -5.8);
  skillsGroup.add(altar);
  const chestBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.9, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.72, metalness: 0.1 })
  );
  chestBody.position.set(0, 1.18, -5.8);
  skillsGroup.add(chestBody);
  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 1.1), goldMat);
  chestBand.position.set(0, 1.48, -5.8);
  skillsGroup.add(chestBand);

  // 11 Floating interactive Skill Artifacts in a wide two-row arc
  const skillCoins: { mesh: THREE.Group; baseY: number; phase: number; id: string }[] = [];
  SKILLS_LIST.forEach((skill, idx) => {
    const row = idx < 6 ? 0 : 1;
    const rowCount = row === 0 ? 6 : 5;
    const colIdx = row === 0 ? idx : idx - 6;
    const t = (colIdx / (rowCount - 1)) * 2 - 1;
    const angle = t * (row === 0 ? 0.96 : 0.78);
    const radius = row === 0 ? 6.4 : 4.55;
    const x = Math.sin(angle) * radius;
    const z = -Math.cos(angle) * radius + 1.8;
    const baseY = row === 0 ? 2.95 : 1.75;

    const holder = new THREE.Group();
    holder.position.set(x, baseY, z);

    const badgeTex = createSkillBadgeTexture(skill.name, skill.category, skill.color, skill.accent);
    localTextures.push(badgeTex);

    const discMat = new THREE.MeshStandardMaterial({
      map: badgeTex,
      roughness: 0.35,
      metalness: 0.45,
      emissive: new THREE.Color(skill.color),
      emissiveIntensity: 0.25,
    });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 24), [goldMat, discMat, discMat]);
    disc.rotation.x = Math.PI / 2;
    holder.add(disc);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.055, 8, 28), goldMat);
    holder.add(rim);

    // Hitbox for easy clicking
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 8, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    registerClickable(hit, { type: 'skill', id: skill.id }, clickables);
    holder.add(hit);

    skillsGroup.add(holder);
    skillCoins.push({ mesh: holder, baseY, phase: idx * 0.58, id: skill.id });
  });

  const skillsTorches: TorchObject[] = [];
  [
    [-7.5, -2.5],
    [7.5, -2.5],
    [-6.2, 3.2],
    [6.2, 3.2],
  ].forEach(([x, z]) => {
    const t = createAncientTorch(2.8);
    t.group.position.set(x, 0, z);
    skillsGroup.add(t.group);
    skillsTorches.push(t);
  });

  // ------------------------------------------------------------------
  // LEVEL 3: MY PROJECTS — 3D Ancient Library
  // ------------------------------------------------------------------
  const projectsGroup = new THREE.Group();
  const libFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 18), darkFloorMat);
  libFloor.position.y = -0.2;
  libFloor.receiveShadow = true;
  projectsGroup.add(libFloor);

  // Tall ancient bookshelves lining the back & flanks
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x382417, roughness: 0.82, metalness: 0.06 });
  const spineColors = [0x6e2a20, 0x244a38, 0x2b3e5c, 0x6b5020, 0x4b2a4a];
  const shelfPositions: [number, number, number][] = [
    [-7.2, 0, -5.5],
    [-3.6, 0, -6.2],
    [0, 0, -6.5],
    [3.6, 0, -6.2],
    [7.2, 0, -5.5],
  ];
  shelfPositions.forEach(([x, y, z], idx) => {
    const rack = new THREE.Group();
    rack.position.set(x, y, z);
    rack.rotation.y = (idx - 2) * -0.18;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.2, 0.7), woodMat);
    frame.position.y = 3.6;
    rack.add(frame);
    for (let s = 0; s < 5; s++) {
      for (let b = 0; b < 7; b++) {
        const bookMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.85 + ((s + b) % 3) * 0.12, 0.56),
          new THREE.MeshStandardMaterial({
            color: spineColors[(s * 3 + b + idx) % spineColors.length],
            roughness: 0.75,
          })
        );
        bookMesh.position.set(-1.02 + b * 0.34, 1.0 + s * 1.25, 0.18);
        rack.add(bookMesh);
      }
    }
    projectsGroup.add(rack);
  });

  // Two prominent floating magical project books
  const projectBooks: { mesh: THREE.Group; baseY: number; phase: number; halo: THREE.Mesh; id: string }[] = [];
  PROJECTS_LIST.forEach((proj, idx) => {
    const x = idx === 0 ? -2.45 : 2.45;
    const baseY = 2.45;
    const z = 0.2;

    const bookGroup = new THREE.Group();
    bookGroup.position.set(x, baseY, z);

    const coverTex = createBookCoverTexture(proj.title, proj.bookColor, proj.spineAccent);
    localTextures.push(coverTex);

    const coverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.48,
      metalness: 0.28,
    });
    const leatherMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(proj.bookColor),
      roughness: 0.65,
      metalness: 0.15,
    });
    const pageMat = new THREE.MeshStandardMaterial({
      color: 0xe6d9b8,
      roughness: 0.92,
    });

    const bookBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.48, 0.46), [
      pageMat,
      leatherMat,
      pageMat,
      pageMat,
      coverMat,
      leatherMat,
    ]);
    bookBody.castShadow = true;
    bookGroup.add(bookBody);

    // Ornate glowing energy halo ring around book
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.045, 10, 40),
      new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0x3edba6 : 0xf0be59,
        transparent: true,
        opacity: 0.72,
      })
    );
    halo.rotation.x = Math.PI / 2 - 0.35;
    bookGroup.add(halo);

    // Pedestal beneath each floating book
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.9, 8), stoneMat);
    ped.position.set(x, 0.45, z);
    projectsGroup.add(ped);

    // Easy click proxy
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.9, 0.9),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    registerClickable(hit, { type: 'project', id: proj.id }, clickables);
    bookGroup.add(hit);

    projectsGroup.add(bookGroup);
    projectBooks.push({ mesh: bookGroup, baseY, phase: idx * 1.8, halo, id: proj.id });
  });

  const projectTorches: TorchObject[] = [];
  [
    [-5.8, -1.5],
    [5.8, -1.5],
    [0, -2.5],
  ].forEach(([x, z]) => {
    const t = createAncientTorch(2.8);
    t.group.position.set(x, 0, z);
    projectsGroup.add(t.group);
    projectTorches.push(t);
  });

  // ------------------------------------------------------------------
  // LEVEL 4: EDUCATION — Temple Hall with Glowing Pillars
  // ------------------------------------------------------------------
  const educationGroup = new THREE.Group();
  const eduFloor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 24), darkFloorMat);
  eduFloor.position.y = -0.2;
  eduFloor.receiveShadow = true;
  educationGroup.add(eduFloor);

  const glowStrips: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const z = -4.5 + i * 4.5;
    [-5.2, 5.2].forEach((x) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 8.8, 12), stoneMat);
      col.position.set(x, 4.4, z);
      educationGroup.add(col);
      const glow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.72, 1.2, 12),
        new THREE.MeshStandardMaterial({
          color: 0x3edba6,
          emissive: 0x20a87b,
          emissiveIntensity: 1.15,
          roughness: 0.2,
        })
      );
      glow.position.set(x, 2.2, z);
      educationGroup.add(glow);
      glowStrips.push(glow);
    });
  }

  // 3 Animated Golden Trophies (BCA 2026, PUC 2023, SSLC 2021)
  const eduTrophies: { mesh: THREE.Group; baseY: number; phase: number; id: string }[] = [];
  EDUCATION_LIST.forEach((edu, idx) => {
    const x = (idx - 1) * 3.1;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, idx === 0 ? 1.55 : idx === 1 ? 1.15 : 0.85, 10), stoneMat);
    const pedH = idx === 0 ? 1.55 : idx === 1 ? 1.15 : 0.85;
    ped.position.set(x, pedH / 2, -0.8);
    educationGroup.add(ped);

    const trophy = createEducationTrophy();
    const baseY = pedH + 0.35;
    trophy.position.set(x, baseY, -0.8);
    trophy.scale.setScalar(idx === 0 ? 1.22 : 1.02);

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 2.2, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.y = 0.9;
    registerClickable(hit, { type: 'education', id: edu.id }, clickables);
    trophy.add(hit);

    educationGroup.add(trophy);
    eduTrophies.push({ mesh: trophy, baseY, phase: idx * 1.1, id: edu.id });
  });

  // ------------------------------------------------------------------
  // LEVEL 5: CERTIFICATIONS — Golden Achievement Room
  // ------------------------------------------------------------------
  const certGroup = new THREE.Group();
  const certFloor = new THREE.Mesh(new THREE.CylinderGeometry(12, 12.5, 0.4, 32), darkFloorMat);
  certFloor.position.y = -0.2;
  certFloor.receiveShadow = true;
  certGroup.add(certFloor);

  const certCards: { mesh: THREE.Group; baseY: number; phase: number; id: string }[] = [];
  CERTIFICATES_LIST.forEach((cert, idx) => {
    const t = CERTIFICATES_LIST.length === 1 ? 0 : (idx / (CERTIFICATES_LIST.length - 1)) * 2 - 1;
    const angle = t * 0.82;
    const radius = 5.4;
    const x = Math.sin(angle) * radius;
    const z = -Math.cos(angle) * radius + 2.6;
    const baseY = 2.5 + (idx % 2 === 0 ? 0.25 : -0.15);

    const cardGroup = new THREE.Group();
    cardGroup.position.set(x, baseY, z);
    cardGroup.rotation.y = -angle * 0.65;

    const tex = createCertificateCardTexture(cert.title, cert.issuer, cert.focus);
    localTextures.push(tex);
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.36,
      metalness: 0.25,
    });

    const card = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.72, 0.14), [
      goldMat,
      goldMat,
      goldMat,
      goldMat,
      faceMat,
      stoneMat,
    ]);
    card.castShadow = true;
    cardGroup.add(card);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 1.9, 0.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    registerClickable(hit, { type: 'certificate', id: cert.id }, clickables);
    cardGroup.add(hit);

    certGroup.add(cardGroup);
    certCards.push({ mesh: cardGroup, baseY, phase: idx * 0.9, id: cert.id });
  });

  const certTorches: TorchObject[] = [];
  [
    [-6.4, -1.5],
    [6.4, -1.5],
  ].forEach(([x, z]) => {
    const t = createAncientTorch(2.6);
    t.group.position.set(x, 0, z);
    certGroup.add(t.group);
    certTorches.push(t);
  });

  // ------------------------------------------------------------------
  // LEVEL 6: CONTACT ME — Magical Temple Exit Portal
  // ------------------------------------------------------------------
  const contactGroup = new THREE.Group();
  const cFloor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 18), darkFloorMat);
  cFloor.position.y = -0.2;
  cFloor.receiveShadow = true;
  contactGroup.add(cFloor);

  // Stepping stone path leading to portal
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.6 - i * 0.15, 0.16, 1.3), stoneMat);
    step.position.set(0, 0.08, 3.8 - i * 1.8);
    contactGroup.add(step);
  }

  // Monumental stone archway
  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.2, 1.4), stoneMat);
  archLeft.position.set(-3.1, 3.1, -3.2);
  const archRight = archLeft.clone();
  archRight.position.x = 3.1;
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.25, 1.65), stoneMat);
  archTop.position.set(0, 6.5, -3.2);
  contactGroup.add(archLeft, archRight, archTop);

  // Glowing golden portal ring
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.18, 12, 48),
    new THREE.MeshStandardMaterial({
      color: 0xf4c45d,
      emissive: 0xc27e18,
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.2,
    })
  );
  portalRing.position.set(0, 3.05, -3.0);
  contactGroup.add(portalRing);

  const portalInner = new THREE.Mesh(
    new THREE.CircleGeometry(2.48, 48),
    new THREE.MeshBasicMaterial({
      map: textures.portalMap,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    })
  );
  portalInner.position.set(0, 3.05, -3.05);
  registerClickable(portalInner, { type: 'portal', id: 'contact' }, clickables);
  contactGroup.add(portalInner);

  const contactTorches: TorchObject[] = [];
  [
    [-4.3, -1.8],
    [4.3, -1.8],
    [-4.3, 2.2],
    [4.3, 2.2],
  ].forEach(([x, z]) => {
    const t = createAncientTorch(2.7);
    t.group.position.set(x, 0, z);
    contactGroup.add(t.group);
    contactTorches.push(t);
  });

  // Start all chambers hidden
  aboutGroup.visible = false;
  skillsGroup.visible = false;
  projectsGroup.visible = false;
  educationGroup.visible = false;
  certGroup.visible = false;
  contactGroup.visible = false;

  return {
    about: { group: aboutGroup, avatar: aboutAvatar, rings: aboutRings, torches: aboutTorches },
    skills: { group: skillsGroup, coins: skillCoins, torches: skillsTorches },
    projects: { group: projectsGroup, books: projectBooks, torches: projectTorches },
    education: { group: educationGroup, trophies: eduTrophies, glowStrips },
    certificates: { group: certGroup, cards: certCards, torches: certTorches },
    contact: { group: contactGroup, portalInner, portalRing, torches: contactTorches },
    clickables,
    dispose: () => {
      localTextures.forEach((t) => t.dispose());
    },
  };
}
