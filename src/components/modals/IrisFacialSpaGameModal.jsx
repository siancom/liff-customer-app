import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Calendar,
  Orbit,
  ZoomIn,
  CheckCircle2,
} from 'lucide-react';

// 🎵 Ultra-Realistic ASMR Peel Audio (Fine micro-crackles + sticky rip + pore release pops)
function createPeelAsmrAudio() {
  let ctx = null;
  const getCtx = () => {
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  return {
    playStickyPeel(intensity = 0.6) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      // 1. Sticky tape micro-rip noise burst
      const len = Math.floor(c.sampleRate * 0.05);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.3);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600 + Math.random() * 1400, now);
      bp.Q.setValueAtTime(2.5, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.18 * intensity, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(now);

      // 2. Subtle tiny pore-plug release "tick/pop"
      if (Math.random() > 0.35) {
        const osc = c.createOscillator();
        const og = c.createGain();
        osc.type = 'sine';
        const f = 520 + Math.random() * 480;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.6, now + 0.025);
        og.gain.setValueAtTime(0.06, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        osc.connect(og);
        og.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.032);
      }
    },
    playApply() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.14);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    },
    playFinishChime() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.065);
        g.gain.setValueAtTime(0.12, now + idx * 0.065);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.28);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.3);
      });
    },
  };
}

// Sculpted Anatomical 3D Nose & Cheek Heightfield
function noseSurfaceZ(x, y) {
  const faceBase = Math.max(0, 0.42 - 0.045 * (x * x + y * y * 0.7));
  // Prominent sculpted nose bridge
  const bridgeEnv = Math.max(0, 1 - Math.pow((y - 0.25) / 1.55, 2));
  const bridge = 0.92 * Math.exp(-(x * x) / 0.32) * bridgeEnv;
  // Pronounced rounded 3D nose tip
  const tip = 0.72 * Math.exp(-((x * x) / 0.28 + Math.pow(y + 0.48, 2) / 0.22));
  // Realistic left & right alae (nose wings)
  const wingL = 0.42 * Math.exp(-(Math.pow(x + 0.72, 2) / 0.15 + Math.pow(y + 0.56, 2) / 0.16));
  const wingR = 0.42 * Math.exp(-(Math.pow(x - 0.72, 2) / 0.15 + Math.pow(y + 0.56, 2) / 0.16));
  // Subtle alar crease groove separating nose wing from cheek
  const grooveL = -0.14 * Math.exp(-(Math.pow(x + 1.02, 2) / 0.04 + Math.pow(y + 0.46, 2) / 0.24));
  const grooveR = -0.14 * Math.exp(-(Math.pow(x - 1.02, 2) / 0.04 + Math.pow(y + 0.46, 2) / 0.24));
  // Soft cheek contour
  const cheekL = 0.24 * Math.exp(-(Math.pow(x + 1.65, 2) / 0.85 + Math.pow(y + 0.1, 2) / 1.1));
  const cheekR = 0.24 * Math.exp(-(Math.pow(x - 1.65, 2) / 0.85 + Math.pow(y + 0.1, 2) / 1.1));
  return faceBase + bridge + tip + wingL + wingR + grooveL + grooveR + cheekL + cheekR;
}

// Compute approximate surface normal at (x, y)
function noseSurfaceNormal(x, y) {
  const eps = 0.02;
  const dzdx = (noseSurfaceZ(x + eps, y) - noseSurfaceZ(x - eps, y)) / (2 * eps);
  const dzdy = (noseSurfaceZ(x, y + eps) - noseSurfaceZ(x, y - eps)) / (2 * eps);
  return new THREE.Vector3(-dzdx, -dzdy, 1).normalize();
}

// High-detail Photorealistic Skin Color + Micro-Pore Bump Texture
function buildHyperRealisticSkinMaps() {
  const size = 1024;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  // Natural warm Asian skin tone gradient
  const grad = cCtx.createRadialGradient(size * 0.5, size * 0.46, 40, size * 0.5, size * 0.5, size * 0.58);
  grad.addColorStop(0, '#f4cfb7');
  grad.addColorStop(0.42, '#e6b699');
  grad.addColorStop(0.78, '#d59d7e');
  grad.addColorStop(1, '#c08566');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  // Subtle reddish nose-wing warmth (hyper-realistic capillary tone)
  [
    [0.37, 0.61, 0.11],
    [0.63, 0.61, 0.11],
    [0.5, 0.58, 0.12],
  ].forEach(([cx, cy, rr]) => {
    const rg = cCtx.createRadialGradient(size * cx, size * cy, 4, size * cx, size * cy, size * rr);
    rg.addColorStop(0, 'rgba(218,108,104,0.18)');
    rg.addColorStop(1, 'rgba(218,108,104,0)');
    cCtx.fillStyle = rg;
    cCtx.fillRect(0, 0, size, size);
  });

  // High-frequency bump map (micro-skin cells & natural pore craters)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 9500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.7 + Math.random() * 1.7;
    const isPore = Math.random() > 0.35;
    bCtx.fillStyle = isPore ? 'rgba(38,38,38,0.48)' : 'rgba(205,205,205,0.28)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    cCtx.fillStyle = isPore ? 'rgba(130,68,42,0.065)' : 'rgba(255,244,235,0.055)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const colorTex = new THREE.CanvasTexture(cCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const bumpTex = new THREE.CanvasTexture(bCanvas);
  return { colorTex, bumpTex };
}

// Matte Charcoal Strip Fabric Texture
function buildCharcoalStripTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#141821';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Check if (x, y) is inside the butterfly nose-strip silhouette
function isInsideNoseStrip(x, y) {
  // Butterfly/arch shape covering nose bridge + tip + both wings
  if (y < -0.92 || y > 0.78) return false;
  const maxHalfW = y < -0.15 ? 1.02 - Math.abs(y + 0.52) * 0.42 : 0.72 - (y + 0.15) * 0.45;
  return Math.abs(x) <= Math.max(0.28, maxHalfW);
}

// Generate 135 realistically varied blackheads + 68 fine vellus hairs across the nose
function generateRealisticNoseFollicles() {
  const plugs = [];
  const hairs = [];

  // Cluster density: highest on nose tip (-0.65..-0.15) and wings (|x| 0.35..0.9)
  let attempts = 0;
  while (plugs.length < 135 && attempts < 2200) {
    attempts++;
    const x = (Math.random() * 2 - 1) * 0.98;
    const y = -0.88 + Math.random() * 1.62;
    if (!isInsideNoseStrip(x, y)) continue;

    // Avoid exact overlap with existing plugs
    const tooClose = plugs.some((p) => Math.hypot(p.x - x, p.y - y) < 0.088);
    if (tooClose) continue;

    // Varied realistic sizes: Large bulbous deep plugs (18%), Medium filaments (44%), Fine small plugs (38%)
    const roll = Math.random();
    let tier = 'small';
    let radius = 0.014 + Math.random() * 0.008;
    let length = 0.13 + Math.random() * 0.08;
    if (roll < 0.19) {
      tier = 'large';
      radius = 0.028 + Math.random() * 0.012;
      length = 0.28 + Math.random() * 0.14; // Deep long root!
    } else if (roll < 0.62) {
      tier = 'medium';
      radius = 0.02 + Math.random() * 0.008;
      length = 0.19 + Math.random() * 0.1;
    }

    const z = noseSurfaceZ(x, y);
    const tiltX = (Math.random() - 0.5) * 0.28;
    const tiltY = (Math.random() - 0.5) * 0.28;
    plugs.push({ x, y, z, radius, length, tier, tiltX, tiltY });
  }

  // 68 Ultra-fine curved vellus hairs (ขนอ่อนบนจมูก) scattered naturally among pores
  let hAttempts = 0;
  while (hairs.length < 68 && hAttempts < 1200) {
    hAttempts++;
    const x = (Math.random() * 2 - 1) * 0.96;
    const y = -0.86 + Math.random() * 1.58;
    if (!isInsideNoseStrip(x, y)) continue;
    const z = noseSurfaceZ(x, y);
    hairs.push({
      x,
      y,
      z,
      length: 0.16 + Math.random() * 0.22, // fine delicate hair length
      bend: (Math.random() - 0.5) * 0.65,
      yaw: Math.random() * Math.PI * 2,
    });
  }

  const stats = {
    totalPlugs: plugs.length,
    large: plugs.filter((p) => p.tier === 'large').length,
    medium: plugs.filter((p) => p.tier === 'medium').length,
    small: plugs.filter((p) => p.tier === 'small').length,
    totalHairs: hairs.length,
  };

  return { plugs, hairs, stats };
}

export default function IrisFacialSpaGameModal({ isOpen, onClose, onGoToBooking, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createPeelAsmrAudio();

  const mountRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [phase, setPhase] = useState('ready'); // 'ready' | 'peeling' | 'inspect'
  const [peelPct, setPeelPct] = useState(0);
  const [pulledPlugsUI, setPulledPlugsUI] = useState(0);
  const [pulledHairsUI, setPulledHairsUI] = useState(0);
  const [statsUI, setStatsUI] = useState({ totalPlugs: 135, large: 25, medium: 58, small: 52, totalHairs: 68 });
  const [cameraMode, setCameraMode] = useState('macro3d'); // 'macro3d' | 'side' | 'closeup'
  const [resetTick, setResetTick] = useState(0);

  const phaseRef = useRef('ready');
  const mutedRef = useRef(false);
  const camModeRef = useRef('macro3d');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    camModeRef.current = cameraMode;
  }, [cameraMode]);

  const resetGame = useCallback(() => {
    phaseRef.current = 'ready';
    setPhase('ready');
    setPeelPct(0);
    setPulledPlugsUI(0);
    setPulledHairsUI(0);
    setCameraMode('macro3d');
    setResetTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!isOpen || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 410;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#18131a');

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(0.85, -0.55, 4.15);
    camera.lookAt(0, -0.1, 0.95);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Dramatic Macro Studio Lighting (brings out every single 3D sebum root & hair!)
    const hemi = new THREE.HemisphereLight('#fff4eb', '#4a3530', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffaf2', 1.65);
    keyLight.position.set(2.4, 3.2, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    // Strong warm-white raking rim light from the side to illuminate the forest of pulled-out plugs & fine hairs!
    const rimLight = new THREE.DirectionalLight('#ffe4d6', 1.25);
    rimLight.position.set(-3.4, 1.2, 1.6);
    scene.add(rimLight);

    const underFill = new THREE.PointLight('#ffd6e8', 0.65, 10);
    underFill.position.set(0, -2.5, 2.5);
    scene.add(underFill);

    // 1. Hyper-Realistic 3D Sculpted Nose & Cheek Surface (90x90 Mesh)
    const { colorTex, bumpTex } = buildHyperRealisticSkinMaps();
    const skinGeo = new THREE.PlaneGeometry(5.0, 5.0, 88, 88);
    const sPos = skinGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const vx = sPos.getX(i);
      const vy = sPos.getY(i);
      sPos.setZ(i, noseSurfaceZ(vx, vy));
    }
    skinGeo.computeVertexNormals();

    const skinMat = new THREE.MeshPhysicalMaterial({
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.042,
      roughness: 0.44,
      metalness: 0.0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.38,
    });
    const skinMesh = new THREE.Mesh(skinGeo, skinMat);
    skinMesh.receiveShadow = true;
    scene.add(skinMesh);

    // 2. Generate 135 Varied Blackheads + 68 Fine Vellus Hairs
    const { plugs, hairs, stats } = generateRealisticNoseFollicles();
    setStatsUI(stats);

    // Build shared tapered organic sebum root geometry (bulbous waxy root + narrowed neck)
    const rootProfile = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.65, 0.08),
      new THREE.Vector2(1.0, 0.32),
      new THREE.Vector2(0.92, 0.68),
      new THREE.Vector2(0.75, 0.92),
      new THREE.Vector2(0.5, 1.0),
    ];
    const rootGeo = new THREE.LatheGeometry(rootProfile, 10);
    rootGeo.rotateX(-Math.PI / 2); // now extends along -Z (into the pore) from z=0 to z=-1

    const tipGeo = new THREE.SphereGeometry(0.95, 10, 8);
    const craterGeo = new THREE.RingGeometry(0.65, 1.45, 12);

    const rootMat = new THREE.MeshPhysicalMaterial({
      color: '#f7e49c',
      emissive: '#6e5210',
      emissiveIntensity: 0.12,
      roughness: 0.3,
      clearcoat: 0.75,
    });
    const tipMat = new THREE.MeshStandardMaterial({
      color: '#1b1411',
      roughness: 0.48,
    });
    const craterMat = new THREE.MeshBasicMaterial({
      color: '#6b3b24',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // InstancedMeshes for buttery 60 FPS even with 135+ plugs & 68+ hairs!
    const rootInst = new THREE.InstancedMesh(rootGeo, rootMat, plugs.length);
    const tipInst = new THREE.InstancedMesh(tipGeo, tipMat, plugs.length);
    const craterInst = new THREE.InstancedMesh(craterGeo, craterMat, plugs.length);
    rootInst.castShadow = true;
    scene.add(craterInst);
    scene.add(rootInst);
    scene.add(tipInst);

    // Ultra-fine curved 3D Vellus Hairs (ขนอ่อนเส้นเล็กสีน้ำตาลเข้ม-ดำ)
    const hairCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.02, 0.01, -0.35),
      new THREE.Vector3(0.06, -0.02, -0.72),
      new THREE.Vector3(0.11, -0.03, -1.0),
    ]);
    const hairGeo = new THREE.TubeGeometry(hairCurve, 7, 0.008, 5, false);
    const hairMat = new THREE.MeshStandardMaterial({
      color: '#2b1e17',
      roughness: 0.6,
    });
    const hairInst = new THREE.InstancedMesh(hairGeo, hairMat, hairs.length);
    scene.add(hairInst);

    // 3. Textured 3D Charcoal Nose Strip Mesh (Butterfly silhouette deformed smoothly in 3D!)
    const stripW = 2.15;
    const stripH = 1.85;
    const stripYCenter = -0.06;
    const stripGeo = new THREE.PlaneGeometry(stripW, stripH, 32, 34);
    const stripBaseXY = [];
    const sp = stripGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      let vx = sp.getX(i);
      const vy = sp.getY(i) + stripYCenter;
      // Pinch upper bridge slightly into a realistic nose-strip butterfly contour
      const widthFactor = vy < -0.15 ? 1.0 : Math.max(0.56, 1.0 - (vy + 0.15) * 0.45);
      vx *= widthFactor;
      stripBaseXY.push({ x: vx, y: vy });
    }
    const charcoalTex = buildCharcoalStripTexture();
    const stripMat = new THREE.MeshStandardMaterial({
      map: charcoalTex,
      roughness: 0.84,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const stripMesh = new THREE.Mesh(stripGeo, stripMat);
    stripMesh.visible = false;
    stripMesh.castShadow = true;
    scene.add(stripMesh);

    // Dummy Object3D for fast matrix updates
    const dummy = new THREE.Object3D();
    const inspectGroup = new THREE.Group(); // holds detached strip + plugs + hairs in Inspect mode!
    inspectGroup.visible = false;
    scene.add(inspectGroup);

    // Update 3D strip curl + 135 blackhead plugs + 68 vellus hairs for peelProgress (0..100)
    const update3DPeel = (pct) => {
      const bottomY = stripYCenter - stripH / 2;
      const peelLineY = bottomY + (pct / 100) * (stripH + 0.16);
      const pos = stripGeo.attributes.position;

      for (let i = 0; i < pos.count; i++) {
        const { x, y } = stripBaseXY[i];
        const baseZ = noseSurfaceZ(x, y) + 0.025;
        if (y >= peelLineY) {
          pos.setXYZ(i, x, y, baseZ);
        } else {
          const d = peelLineY - y;
          const R = 0.34;
          const ang = Math.min(Math.PI * 0.94, d / R);
          const extra = Math.max(0, d - R * Math.PI * 0.94);
          const cy = peelLineY + R * Math.sin(ang) + extra * 0.92;
          const cz = baseZ + R * (1 - Math.cos(ang)) + extra * 0.36;
          pos.setXYZ(i, x, cy, cz);
        }
      }
      pos.needsUpdate = true;
      stripGeo.computeVertexNormals();

      // Update 135 3D Blackhead Plugs & Pore Craters
      let pulledP = 0;
      for (let i = 0; i < plugs.length; i++) {
        const p = plugs[i];

        // Pore crater on the nose skin
        dummy.position.set(p.x, p.y, p.z + 0.008);
        dummy.rotation.set(0, 0, 0);
        const isCleared = phaseRef.current !== 'ready' && p.y < peelLineY;
        const craterScale = isCleared ? p.radius * 0.72 : p.radius * 1.1;
        dummy.scale.set(craterScale, craterScale, 1);
        dummy.updateMatrix();
        craterInst.setMatrixAt(i, dummy.matrix);

        if (phaseRef.current === 'ready' || p.y >= peelLineY) {
          // Embedded inside pore: only oxidized dark tip peeks out at surface!
          dummy.position.set(p.x, p.y, p.z + 0.004);
          dummy.rotation.set(p.tiltX, p.tiltY, 0);
          dummy.scale.set(p.radius, p.radius, p.length);
          dummy.updateMatrix();
          rootInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(p.x, p.y, p.z + 0.008);
          dummy.scale.set(p.radius * 1.05, p.radius * 1.05, p.radius * 0.6);
          dummy.updateMatrix();
          tipInst.setMatrixAt(i, dummy.matrix);
        } else {
          pulledP++;
          const d = peelLineY - p.y;
          const R = 0.34;
          const ang = Math.min(Math.PI * 0.94, d / R);
          const extra = Math.max(0, d - R * Math.PI * 0.94);
          const cy = peelLineY + R * Math.sin(ang) + extra * 0.92;
          const cz = p.z + 0.032 + R * (1 - Math.cos(ang)) + extra * 0.36;

          // Stretch slightly right as it exits the pore crater!
          const stretchBoost = d < 0.18 ? 1 + (d / 0.18) * 0.35 : 1.0;

          dummy.position.set(p.x, cy, cz);
          dummy.rotation.set(-ang + p.tiltX, p.tiltY, 0);
          dummy.scale.set(p.radius, p.radius, p.length * stretchBoost);
          dummy.updateMatrix();
          rootInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(p.x, cy, cz);
          dummy.scale.set(p.radius * 0.9, p.radius * 0.9, p.radius * 0.55);
          dummy.updateMatrix();
          tipInst.setMatrixAt(i, dummy.matrix);
        }
      }
      craterInst.instanceMatrix.needsUpdate = true;
      rootInst.instanceMatrix.needsUpdate = true;
      tipInst.instanceMatrix.needsUpdate = true;

      // Update 68 Ultra-Fine Vellus Hairs (ขนอ่อนที่ติดออกมากับแผ่นลอก!)
      let pulledH = 0;
      for (let i = 0; i < hairs.length; i++) {
        const h = hairs[i];
        if (phaseRef.current === 'ready' || h.y >= peelLineY) {
          // Lying flat/softly against nose skin
          dummy.position.set(h.x, h.y, h.z + 0.01);
          dummy.rotation.set(1.25, h.bend, h.yaw);
          dummy.scale.set(1, 1, h.length * 0.7);
          dummy.updateMatrix();
          hairInst.setMatrixAt(i, dummy.matrix);
        } else {
          pulledH++;
          const d = peelLineY - h.y;
          const R = 0.34;
          const ang = Math.min(Math.PI * 0.94, d / R);
          const extra = Math.max(0, d - R * Math.PI * 0.94);
          const cy = peelLineY + R * Math.sin(ang) + extra * 0.92;
          const cz = h.z + 0.032 + R * (1 - Math.cos(ang)) + extra * 0.36;

          dummy.position.set(h.x, cy, cz);
          dummy.rotation.set(-ang + h.bend * 0.45, h.bend * 0.3, h.yaw);
          dummy.scale.set(1, 1, h.length);
          dummy.updateMatrix();
          hairInst.setMatrixAt(i, dummy.matrix);
        }
      }
      hairInst.instanceMatrix.needsUpdate = true;

      setPulledPlugsUI(pulledP);
      setPulledHairsUI(pulledH);
    };

    // Build 360° Inspectable Strip Trophy when peeling reaches 100%!
    const enterInspectMode = () => {
      // Flatten strip cleanly in inspectGroup facing camera so user can orbit & admire the entire forest of 135 plugs + 68 hairs!
      skinMesh.visible = false;
      craterInst.visible = false;
      stripMesh.visible = false;
      rootInst.visible = false;
      tipInst.visible = false;
      hairInst.visible = false;

      const flatStripGeo = new THREE.PlaneGeometry(2.3, 1.85, 24, 24);
      const fPos = flatStripGeo.attributes.position;
      for (let i = 0; i < fPos.count; i++) {
        const fx = fPos.getX(i);
        const fy = fPos.getY(i);
        // Slight realistic curved arc like a freshly peeled nose strip held in hand
        fPos.setZ(i, -0.18 * fx * fx);
      }
      flatStripGeo.computeVertexNormals();
      const flatStrip = new THREE.Mesh(flatStripGeo, stripMat);
      inspectGroup.add(flatStrip);

      const iRoot = new THREE.InstancedMesh(rootGeo, rootMat, plugs.length);
      const iTip = new THREE.InstancedMesh(tipGeo, tipMat, plugs.length);
      const iHair = new THREE.InstancedMesh(hairGeo, hairMat, hairs.length);

      for (let i = 0; i < plugs.length; i++) {
        const p = plugs[i];
        const pz = -0.18 * p.x * p.x;
        // Root sticking straight OUT toward viewer (+Z) from sticky dark surface!
        dummy.position.set(p.x, p.y - stripYCenter, pz);
        dummy.rotation.set(Math.PI + p.tiltX, p.tiltY, 0);
        dummy.scale.set(p.radius * 1.15, p.radius * 1.15, p.length * 1.15);
        dummy.updateMatrix();
        iRoot.setMatrixAt(i, dummy.matrix);

        dummy.position.set(p.x, p.y - stripYCenter, pz + 0.01);
        dummy.scale.set(p.radius, p.radius, p.radius * 0.5);
        dummy.updateMatrix();
        iTip.setMatrixAt(i, dummy.matrix);
      }
      iRoot.instanceMatrix.needsUpdate = true;
      iTip.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < hairs.length; i++) {
        const h = hairs[i];
        const hz = -0.18 * h.x * h.x;
        dummy.position.set(h.x, h.y - stripYCenter, hz);
        dummy.rotation.set(Math.PI + h.bend * 0.5, h.bend * 0.4, h.yaw);
        dummy.scale.set(1.1, 1.1, h.length * 1.1);
        dummy.updateMatrix();
        iHair.setMatrixAt(i, dummy.matrix);
      }
      iHair.instanceMatrix.needsUpdate = true;

      inspectGroup.add(iRoot);
      inspectGroup.add(iTip);
      inspectGroup.add(iHair);
      inspectGroup.visible = true;
    };

    // Initial render
    update3DPeel(0);

    // Pointer interaction
    let isDragging = false;
    let currentPct = 0;
    let lastSfxPct = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let inspectRotY = 0.35;
    let inspectRotX = -0.32;
    let pointerTiltX = 0;
    let pointerTiltY = 0;

    const dom = renderer.domElement;
    const onDown = (e) => {
      isDragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      if (phaseRef.current === 'ready') {
        phaseRef.current = 'peeling';
        setPhase('peeling');
        stripMesh.visible = true;
        update3DPeel(0);
        if (!mutedRef.current) sfxRef.current.playApply();
      }
    };

    const onMove = (e) => {
      const rect = dom.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerTiltX = nx;
      pointerTiltY = ny;

      if (!isDragging) return;

      if (phaseRef.current === 'inspect') {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        inspectRotY += dx * 0.012;
        inspectRotX = Math.max(-1.1, Math.min(1.1, inspectRotX + dy * 0.012));
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        return;
      }

      if (phaseRef.current === 'peeling') {
        // Dragging UP smoothly peels the 3D strip from 0% to 100%!
        const dyUp = lastClientY - e.clientY;
        lastClientY = e.clientY;
        if (dyUp > 0) {
          const deltaPct = (dyUp / (rect.height * 0.62)) * 100;
          currentPct = Math.min(100, currentPct + deltaPct);
          update3DPeel(currentPct);
          setPeelPct(Math.round(currentPct));

          // Boost skin smoothness progressively as pores clear
          skinMat.roughness = 0.44 - (currentPct / 100) * 0.22;
          skinMat.clearcoat = 0.18 + (currentPct / 100) * 0.55;

          if (currentPct - lastSfxPct >= 3.2) {
            lastSfxPct = currentPct;
            if (!mutedRef.current) sfxRef.current.playStickyPeel(0.8);
            if (navigator.vibrate) navigator.vibrate(10);
          }

          if (currentPct >= 100) {
            if (!mutedRef.current) sfxRef.current.playFinishChime();
            if (navigator.vibrate) navigator.vibrate([25, 40, 35]);
            phaseRef.current = 'inspect';
            setPhase('inspect');
            enterInspectMode();
            if (showToast) {
              showToast(`🩹 ลอกสำเร็จ! สิวเสี้ยน ${stats.totalPlugs} ตอ + ขนอ่อน ${stats.totalHairs} เส้น — ลากหมุนส่อง 360° ได้เลย!`, 'success');
            }
          }
        }
      }
    };

    const onUp = () => {
      isDragging = false;
    };

    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = null;
    const animate = () => {
      if (phaseRef.current === 'inspect') {
        // Smooth macro close-up orbit around the peeled charcoal strip!
        camera.position.x += (0 - camera.position.x) * 0.08;
        camera.position.y += (0.05 - camera.position.y) * 0.08;
        camera.position.z += (3.15 - camera.position.z) * 0.08;
        camera.lookAt(0, 0, 0);
        if (!isDragging) inspectRotY += 0.004;
        inspectGroup.rotation.y += (inspectRotY - inspectGroup.rotation.y) * 0.12;
        inspectGroup.rotation.x += (inspectRotX - inspectGroup.rotation.x) * 0.12;
      } else {
        // Camera presets: Macro 3/4, Dramatic Side Profile (shows plugs sticking out!), or Extreme Close-up
        const mode = camModeRef.current;
        const tx = (mode === 'side' ? 2.45 : mode === 'closeup' ? 0.45 : 0.85) + pointerTiltX * 0.25;
        const ty = (mode === 'side' ? -0.35 : mode === 'closeup' ? -0.25 : -0.5) + pointerTiltY * 0.2;
        const tz = mode === 'side' ? 3.55 : mode === 'closeup' ? 3.05 : 4.15;
        camera.position.x += (tx - camera.position.x) * 0.08;
        camera.position.y += (ty - camera.position.y) * 0.08;
        camera.position.z += (tz - camera.position.z) * 0.08;
        camera.lookAt(0, -0.1, 0.95);
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
      skinGeo.dispose();
      skinMat.dispose();
      colorTex.dispose();
      bumpTex.dispose();
      charcoalTex.dispose();
      rootGeo.dispose();
      tipGeo.dispose();
      craterGeo.dispose();
      hairGeo.dispose();
    };
  }, [isOpen, resetTick, showToast]);

  if (!isOpen) return null;

  const cycleCamera = () => {
    setCameraMode((m) => (m === 'macro3d' ? 'side' : m === 'side' ? 'closeup' : 'macro3d'));
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[94vh] bg-gradient-to-b from-[#1e1b24] via-[#241f2b] to-[#161922] text-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-white/10 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-900 to-emerald-900 px-5 pt-4 pb-3.5 shrink-0 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-teal-300 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> IRIS Ultra-Macro 3D ASMR
              </div>
              <h2 className="text-lg font-black leading-tight">ลอกสิวเสี้ยน 3 มิติสมจริง</h2>
            </div>
            <div className="flex items-center gap-1.5">
              {phase !== 'inspect' && (
                <button
                  type="button"
                  onClick={cycleCamera}
                  className="px-2.5 py-1.5 rounded-full bg-teal-500/30 hover:bg-teal-500/45 border border-teal-400/40 text-teal-100 text-[10px] font-black flex items-center gap-1 active:scale-95"
                  title="สลับมุมกล้อง 3D"
                >
                  {cameraMode === 'closeup' ? <ZoomIn size={12} /> : <Orbit size={12} />}
                  {cameraMode === 'macro3d' ? 'มุม 3D' : cameraMode === 'side' ? 'มุมข้าง' : 'ซูมใกล้'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center active:scale-95"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center active:scale-95"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Live Plug & Hair Counter Bar */}
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div className="bg-white/10 rounded-xl py-1.5 px-2 border border-white/10">
              <p className="text-[9px] text-teal-200 font-bold">สิวเสี้ยนหลุด</p>
              <p className="text-sm font-black text-amber-300">
                {pulledPlugsUI}/{statsUI.totalPlugs} ตอ
              </p>
            </div>
            <div className="bg-white/10 rounded-xl py-1.5 px-2 border border-white/10">
              <p className="text-[9px] text-teal-200 font-bold">ขนอ่อนติดแผ่น</p>
              <p className="text-sm font-black text-pink-300">
                {pulledHairsUI}/{statsUI.totalHairs} เส้น
              </p>
            </div>
            <div className="bg-white/10 rounded-xl py-1.5 px-2 border border-white/10">
              <p className="text-[9px] text-teal-200 font-bold">ความคืบหน้า</p>
              <p className="text-sm font-black text-emerald-300">{peelPct}%</p>
            </div>
          </div>
        </div>

        {/* 3D Viewport */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[345px] aspect-[340/410] rounded-[28px] overflow-hidden shadow-2xl border border-white/15 bg-[#18131a] touch-none select-none">
            <div ref={mountRef} className="w-full h-full" />

            {/* Live Overlay Badge */}
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-teal-200 text-[10px] font-black px-2.5 py-1 rounded-full border border-white/10 pointer-events-none">
              {phase === 'inspect'
                ? '🔬 โหมดส่องแผ่นลอก 360° (ลากหมุนดูได้เลย!)'
                : '🔬 3D Macro Nose • 135 ตอ + 68 ขนอ่อน'}
            </div>

            {phase === 'ready' && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-xs font-black px-4 py-2.5 rounded-full shadow-lg pointer-events-none animate-bounce whitespace-nowrap">
                แตะที่จมูกเพื่อแปะแผ่นลอกชาร์โคล 🩹
              </div>
            )}

            {phase === 'peeling' && peelPct < 100 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/75 backdrop-blur-md text-white text-xs font-black px-4 py-2 rounded-full border border-teal-400/40 shadow-lg pointer-events-none whitespace-nowrap">
                ⬆️ ลากนิ้วขึ้นช้าๆ เพื่อดึงลอก ({peelPct}%)
              </div>
            )}
          </div>

          {/* Inspect Mode Summary & Booking CTA */}
          {phase === 'inspect' && (
            <div className="w-full mt-3.5 bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/15 text-center space-y-3 animate-in zoom-in-95">
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 text-[11px] font-black px-3 py-1 rounded-full">
                <CheckCircle2 size={13} /> ลอกออกหมดเกลี้ยง! ลากหมุนส่องตอสิวเสี้ยนด้านบนได้เลย
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 text-[10px] font-bold">
                <span className="bg-amber-400/20 text-amber-200 px-2.5 py-1 rounded-full">หัวใหญ่ลึก {statsUI.large} ตอ</span>
                <span className="bg-teal-400/20 text-teal-200 px-2.5 py-1 rounded-full">หัวกลาง {statsUI.medium} ตอ</span>
                <span className="bg-sky-400/20 text-sky-200 px-2.5 py-1 rounded-full">หัวเล็ก {statsUI.small} ตอ</span>
                <span className="bg-pink-400/20 text-pink-200 px-2.5 py-1 rounded-full">ขนอ่อน {statsUI.totalHairs} เส้น</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetGame}
                  className="flex-1 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-black flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <RotateCcw size={14} /> ลอกใหม่อีกรอบ
                </button>
                {onGoToBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToBooking();
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Calendar size={14} /> จองเคลียร์สิวเสี้ยนจริง
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
