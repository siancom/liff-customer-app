import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Calendar,
  Trophy,
  CheckCircle2,
  Orbit,
} from 'lucide-react';

// 🎵 Synthesized ASMR Web Audio SFX
function createAsmrAudio() {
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
    playPop() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.13);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    },
    playPeelCrack() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.055);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400 + Math.random() * 900, now);
      bp.Q.setValueAtTime(2.2, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(now);
    },
    playSqueeze(p = 0.5) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110 + p * 180, now);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    },
    playFoam() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.045);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
      const src = c.createBufferSource();
      src.buffer = buf;
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2800, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(c.destination);
      src.start(now);
    },
    playChime() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        g.gain.setValueAtTime(0.13, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.27);
      });
    },
  };
}

// 3D Sculpted Nose & Cheek Surface Heightfield z = f(x, y)
// Coordinate domain: x in [-2.6, 2.6], y in [-2.6, 2.6]
function skinSurfaceZ(x, y) {
  // Base curved face/cheek dome
  const faceDome = Math.max(0, 0.55 - 0.055 * (x * x + y * y * 0.7));
  // Sculpted 3D nose bridge (elongated Gaussian ridge along x=0, y in [-0.7, 1.5])
  const bridgeY = Math.max(0, 1 - Math.pow((y - 0.35) / 1.35, 2));
  const bridge = 0.82 * Math.exp(-(x * x) / 0.34) * bridgeY;
  // Rounded 3D nose tip at (0, -0.42)
  const tip = 0.62 * Math.exp(-((x * x) / 0.32 + Math.pow(y + 0.42, 2) / 0.24));
  // Left & Right 3D nose wings (alae)
  const wingL = 0.34 * Math.exp(-(Math.pow(x + 0.66, 2) / 0.16 + Math.pow(y + 0.52, 2) / 0.16));
  const wingR = 0.34 * Math.exp(-(Math.pow(x - 0.66, 2) / 0.16 + Math.pow(y + 0.52, 2) / 0.16));
  // Soft rounded cheeks on both sides
  const cheekL = 0.26 * Math.exp(-(Math.pow(x + 1.55, 2) / 0.9 + Math.pow(y + 0.15, 2) / 1.1));
  const cheekR = 0.26 * Math.exp(-(Math.pow(x - 1.55, 2) / 0.9 + Math.pow(y + 0.15, 2) / 1.1));
  return faceDome + bridge + tip + wingL + wingR + cheekL + cheekR;
}

// Generate realistic skin color & micro-pore bump textures on offscreen canvases
function buildSkinMaps() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const g = cCtx.createRadialGradient(size * 0.5, size * 0.48, 24, size * 0.5, size * 0.5, size * 0.6);
  g.addColorStop(0, '#f7d6c1');
  g.addColorStop(0.5, '#eabca0');
  g.addColorStop(1, '#d49d7e');
  cCtx.fillStyle = g;
  cCtx.fillRect(0, 0, size, size);

  // Rosy cheek warmth
  const blushL = cCtx.createRadialGradient(size * 0.22, size * 0.55, 10, size * 0.22, size * 0.55, size * 0.22);
  blushL.addColorStop(0, 'rgba(244,114,148,0.22)');
  blushL.addColorStop(1, 'rgba(244,114,148,0)');
  cCtx.fillStyle = blushL;
  cCtx.fillRect(0, 0, size, size);

  const blushR = cCtx.createRadialGradient(size * 0.78, size * 0.55, 10, size * 0.78, size * 0.55, size * 0.22);
  blushR.addColorStop(0, 'rgba(244,114,148,0.22)');
  blushR.addColorStop(1, 'rgba(244,114,148,0)');
  cCtx.fillStyle = blushR;
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Fine organic skin pores & micro-texture
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.8 + Math.random() * 1.4;
    bCtx.fillStyle = Math.random() > 0.35 ? 'rgba(55,55,55,0.45)' : 'rgba(190,190,190,0.3)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    cCtx.fillStyle = Math.random() > 0.5 ? 'rgba(140,78,52,0.06)' : 'rgba(255,245,235,0.06)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  return { colorTex, bumpTex };
}

const STAGES = [
  {
    id: 'cleanse',
    step: 1,
    title: 'โฟมล้างหน้า 3D',
    icon: '🫧',
    hint: 'ถูฟองโฟม 3 มิติวนให้ทั่วสันจมูกและแก้มเพื่อล้างคราบมัน',
    accent: 'from-sky-400 to-cyan-500',
  },
  {
    id: 'peel',
    step: 2,
    title: 'ลอกแผ่นสิวเสี้ยน 3D',
    icon: '🩹',
    hint: 'ลากนิ้วดึงขึ้นช้าๆ ดูแผ่นชาร์โคลม้วน 3 มิติพร้อมตอสิวเสี้ยน 36 ตอหลุดขึ้นมา!',
    accent: 'from-slate-700 to-teal-600',
  },
  {
    id: 'pop',
    step: 3,
    title: 'กดสิว 3D ด้วยไม้กดสเตนเลส',
    icon: '🎯',
    hint: 'กดค้างที่เม็ดสิว 3 มิติ ไม้กดสิวจะบีบดันหัวสิวยืดออกมาจนดีด POP!',
    accent: 'from-rose-500 to-pink-500',
  },
  {
    id: 'serum',
    step: 4,
    title: 'ลงเซรั่ม 3D Glass Skin',
    icon: '💎',
    hint: 'เกลี่ยเม็ดเซรั่มไข่มุก 3 มิติให้ผิวฉ่ำเงาสะท้อนแสง 100%',
    accent: 'from-violet-500 to-fuchsia-500',
  },
];

export default function IrisFacialSpaGameModal({ isOpen, onClose, onGoToBooking, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createAsmrAudio();

  const mountRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(window.localStorage.getItem('iris_spa_3d_best_v1') || 0);
    } catch {
      return 0;
    }
  });
  const [stripAppliedUI, setStripAppliedUI] = useState(false);
  const [peeledCountUI, setPeeledCountUI] = useState(0);
  const [cameraSideAngle, setCameraSideAngle] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  const stageRef = useRef(0);
  const mutedRef = useRef(false);
  const sideCamRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    stageRef.current = stageIdx;
  }, [stageIdx]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    sideCamRef.current = cameraSideAngle;
  }, [cameraSideAngle]);

  const resetGame = useCallback(() => {
    stageRef.current = 0;
    setStageIdx(0);
    setProgressPct(0);
    setScore(0);
    setStripAppliedUI(false);
    setPeeledCountUI(0);
    setElapsedSec(0);
    startTimeRef.current = Date.now();
    setResetTick((t) => t + 1);
  }, []);

  // Build & run true 3D Three.js WebGL scene
  useEffect(() => {
    if (!isOpen || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 330;
    const height = container.clientHeight || 388;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#fce8f0');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0.65, -0.45, 5.25);
    camera.lookAt(0, 0.05, 0.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio 3-Point Lighting
    const hemi = new THREE.HemisphereLight('#fff5f0', '#d8a48f', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffaf5', 1.45);
    keyLight.position.set(2.8, 3.6, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#ffd6e8', 1.2, 12);
    rimLight.position.set(-3.2, 1.5, 2.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#e0f2fe', 0.55, 10);
    fillLight.position.set(2.5, -2.5, 3.0);
    scene.add(fillLight);

    // 1. 3D Sculpted Skin Surface Mesh (High-res 80x80 vertex mesh!)
    const { colorTex, bumpTex } = buildSkinMaps();
    const skinGeo = new THREE.PlaneGeometry(5.2, 5.2, 76, 76);
    const posAttr = skinGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      posAttr.setZ(i, skinSurfaceZ(x, y));
    }
    skinGeo.computeVertexNormals();

    const skinMat = new THREE.MeshPhysicalMaterial({
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.032,
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.12,
      clearcoatRoughness: 0.45,
    });
    const skinMesh = new THREE.Mesh(skinGeo, skinMat);
    skinMesh.receiveShadow = true;
    scene.add(skinMesh);

    // 2. STAGE 1: 3D Oily Patches + Glossy 3D Soap Bubbles
    const oilGroup = new THREE.Group();
    scene.add(oilGroup);
    const oils = [];
    const oilGeo = new THREE.CircleGeometry(0.42, 20);
    for (let i = 0; i < 12; i++) {
      const ox = -1.35 + (i % 4) * 0.9 + (Math.random() * 0.2 - 0.1);
      const oy = -1.15 + Math.floor(i / 4) * 0.95 + (Math.random() * 0.2 - 0.1);
      const oz = skinSurfaceZ(ox, oy) + 0.02;
      const mat = new THREE.MeshStandardMaterial({
        color: '#8f623d',
        transparent: true,
        opacity: 0.36,
        roughness: 0.22,
        depthWrite: false,
      });
      const m = new THREE.Mesh(oilGeo, mat);
      m.position.set(ox, oy, oz);
      oilGroup.add(m);
      oils.push({ mesh: m, x: ox, y: oy, alpha: 1 });
    }

    const foamBubbles = [];
    const bubbleGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });

    // 3. STAGE 2: 36 REAL 3D BLACKHEAD PLUGS + 3D CURLING CHARCOAL NOSE STRIP
    const peelGroup = new THREE.Group();
    peelGroup.visible = false;
    scene.add(peelGroup);

    const blackheads = [];
    const plugRootGeo = new THREE.CylinderGeometry(0.018, 0.032, 0.24, 10);
    plugRootGeo.rotateX(Math.PI / 2); // align along Z normal
    const plugTipGeo = new THREE.SphereGeometry(0.032, 10, 10);
    const plugRootMat = new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.35 });
    const plugTipMat = new THREE.MeshStandardMaterial({ color: '#1c1512', roughness: 0.4 });

    const bhRows = [
      { y: 0.65, xs: [-0.35, -0.12, 0.12, 0.35] },
      { y: 0.35, xs: [-0.52, -0.26, 0, 0.26, 0.52] },
      { y: 0.02, xs: [-0.68, -0.42, -0.15, 0.15, 0.42, 0.68] },
      { y: -0.3, xs: [-0.82, -0.56, -0.28, 0, 0.28, 0.56, 0.82] },
      { y: -0.58, xs: [-0.74, -0.46, -0.18, 0.18, 0.46, 0.74] },
      { y: -0.82, xs: [-0.45, -0.15, 0.15, 0.45] },
    ];
    bhRows.forEach((row) => {
      row.xs.forEach((rx) => {
        const bx = rx + (Math.random() * 0.07 - 0.035);
        const by = row.y + (Math.random() * 0.07 - 0.035);
        const bz = skinSurfaceZ(bx, by);
        const plug = new THREE.Group();
        const root = new THREE.Mesh(plugRootGeo, plugRootMat);
        root.position.z = -0.11;
        const tip = new THREE.Mesh(plugTipGeo, plugTipMat);
        tip.position.z = 0.01;
        plug.add(root);
        plug.add(tip);
        plug.position.set(bx, by, bz);
        peelGroup.add(plug);
        blackheads.push({ group: plug, x: bx, y: by, baseZ: bz });
      });
    });

    // 3D Charcoal Nose Strip Mesh (subdivided so it physically curls in 3D!)
    const stripW = 2.15;
    const stripH = 1.95;
    const stripYCenter = -0.08;
    const stripGeo = new THREE.PlaneGeometry(stripW, stripH, 24, 28);
    const stripBaseXY = [];
    const sPos = stripGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const vx = sPos.getX(i);
      const vy = sPos.getY(i) + stripYCenter;
      stripBaseXY.push({ x: vx, y: vy });
    }
    const stripMat = new THREE.MeshStandardMaterial({
      color: '#171c26',
      roughness: 0.78,
      metalness: 0.06,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    });
    const stripMesh = new THREE.Mesh(stripGeo, stripMat);
    stripMesh.visible = false;
    stripMesh.castShadow = true;
    peelGroup.add(stripMesh);

    // Helper: deform 3D nose strip & attached 3D blackhead plugs for peelPct (0..100)
    const update3DStripPeel = (pct) => {
      const bottomY = stripYCenter - stripH / 2; // -1.055
      const topY = stripYCenter + stripH / 2; // +0.895
      const peelLineY = bottomY + (pct / 100) * (stripH + 0.15);
      const pos = stripGeo.attributes.position;

      for (let i = 0; i < pos.count; i++) {
        const { x, y } = stripBaseXY[i];
        const baseZ = skinSurfaceZ(x, y) + 0.035;
        if (y >= peelLineY) {
          pos.setXYZ(i, x, y, baseZ);
        } else {
          // Physically curl the peeled portion UP and OUTWARD toward the 3D camera!
          const d = peelLineY - y;
          const R = 0.36; // 3D curl radius
          const angle = Math.min(Math.PI * 0.92, d / R);
          const extra = Math.max(0, d - R * Math.PI * 0.92);
          const curledY = peelLineY + R * Math.sin(angle) + extra * 0.95;
          const curledZ = baseZ + R * (1 - Math.cos(angle)) + extra * 0.32;
          pos.setXYZ(i, x, curledY, curledZ);
        }
      }
      pos.needsUpdate = true;
      stripGeo.computeVertexNormals();

      // Pull each 3D blackhead plug OUT of its nose pore and ride upward on the curled 3D strip!!
      let peeledCount = 0;
      blackheads.forEach((bh) => {
        if (bh.y >= peelLineY) {
          bh.group.position.set(bh.x, bh.y, bh.baseZ);
          bh.group.rotation.set(0, 0, 0);
        } else {
          peeledCount++;
          const d = peelLineY - bh.y;
          const R = 0.36;
          const angle = Math.min(Math.PI * 0.92, d / R);
          const extra = Math.max(0, d - R * Math.PI * 0.92);
          const cy = peelLineY + R * Math.sin(angle) + extra * 0.95;
          const cz = bh.baseZ + 0.04 + R * (1 - Math.cos(angle)) + extra * 0.32;
          bh.group.position.set(bh.x, cy, cz);
          // Rotate plug so its creamy yellow sebum root points straight out of the curled underside!
          bh.group.rotation.x = -angle;
        }
      });
      setPeeledCountUI(peeledCount);
    };

    // 4. STAGE 3: 6 TRUE 3D PIMPLES + 3D CHROME COMEDONE EXTRACTOR
    const pimpleGroup = new THREE.Group();
    pimpleGroup.visible = false;
    scene.add(pimpleGroup);

    const pimples = [];
    const pimpleCoords = [
      { x: -1.25, y: 0.72, r: 0.25 },
      { x: 1.22, y: 0.65, r: 0.23 },
      { x: -0.05, y: -0.35, r: 0.27 },
      { x: -1.15, y: -0.68, r: 0.24 },
      { x: 1.18, y: -0.62, r: 0.25 },
      { x: 0.12, y: 0.85, r: 0.22 },
    ];
    const domeGeo = new THREE.SphereGeometry(1, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.65);
    domeGeo.rotateX(Math.PI / 2);
    const coreGeo = new THREE.CapsuleGeometry(0.065, 0.22, 8, 12);
    coreGeo.rotateX(Math.PI / 2);

    pimpleCoords.forEach((pc, idx) => {
      const pz = skinSurfaceZ(pc.x, pc.y);
      const wrap = new THREE.Group();
      wrap.position.set(pc.x, pc.y, pz - 0.04);

      const domeMat = new THREE.MeshPhysicalMaterial({
        color: '#e11d48',
        roughness: 0.28,
        clearcoat: 0.65,
        transparent: true,
        opacity: 0.92,
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.scale.set(pc.r, pc.r, pc.r * 0.85);
      dome.castShadow = true;
      wrap.add(dome);

      const coreMat = new THREE.MeshPhysicalMaterial({
        color: '#fef08a',
        emissive: '#713f12',
        emissiveIntensity: 0.15,
        roughness: 0.22,
        clearcoat: 0.9,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.z = pc.r * 0.35;
      core.scale.set(0.75, 0.75, 0.45);
      wrap.add(core);

      pimpleGroup.add(wrap);
      pimples.push({
        id: `p3d_${idx}`,
        x: pc.x,
        y: pc.y,
        z: pz,
        r: pc.r,
        wrap,
        dome,
        domeMat,
        core,
        squeeze: 0,
        popped: false,
      });
    });

    // True 3D Metallic Chrome Comedone Extractor Tool
    const extractor = new THREE.Group();
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.95,
      roughness: 0.12,
    });
    const loopMesh = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 12, 28), chromeMat);
    const handleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.2, 16), chromeMat);
    handleMesh.position.set(0.95, -0.75, 0.35);
    handleMesh.rotation.z = Math.PI * 0.32;
    handleMesh.rotation.x = -0.28;
    extractor.add(loopMesh);
    extractor.add(handleMesh);
    extractor.visible = false;
    scene.add(extractor);

    const flyingPlugs = [];

    // 5. STAGE 4: 3D PEARL GLASS-SKIN SERUM SPHERES
    const serumGroup = new THREE.Group();
    serumGroup.visible = false;
    scene.add(serumGroup);
    const serums = [];
    const serumGeo = new THREE.SphereGeometry(0.18, 20, 20);
    const serumCoords = [
      [-1.1, 0.75], [0, 0.85], [1.1, 0.75],
      [-1.2, -0.05], [0, -0.15], [1.2, -0.05],
      [-0.95, -0.85], [0, -0.8], [0.95, -0.85],
    ];
    serumCoords.forEach(([sx, sy]) => {
      const sz = skinSurfaceZ(sx, sy) + 0.12;
      const smat = new THREE.MeshPhysicalMaterial({
        color: '#f5d0fe',
        emissive: '#a855f7',
        emissiveIntensity: 0.18,
        roughness: 0.06,
        clearcoat: 1.0,
        transmission: 0.35,
        transparent: true,
        opacity: 0.92,
      });
      const sm = new THREE.Mesh(serumGeo, smat);
      sm.position.set(sx, sy, sz);
      sm.castShadow = true;
      serumGroup.add(sm);
      serums.push({ mesh: sm, x: sx, y: sy, absorbed: false });
    });

    // Interaction state inside 3D closure
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let isDragging = false;
    let stripApplied = false;
    let peelPct = 0;
    let activePimple = null;
    let lastFoamTime = 0;
    let lastPeelSfx = 0;
    let lastSqueezeSfx = 0;
    let pointerNdcX = 0;
    let pointerNdcY = 0;

    const hitSkinPoint = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdcX = ndc.x;
      pointerNdcY = ndc.y;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(skinMesh);
      return hits.length > 0 ? hits[0].point : null;
    };

    const handleMoveAt = (clientX, clientY) => {
      const st = stageRef.current;
      const pt = hitSkinPoint(clientX, clientY);
      const now = Date.now();

      if (st === 0 && pt) {
        // Spawn 3D glossy foam bubble on skin
        const b = new THREE.Mesh(bubbleGeo, bubbleMat.clone());
        b.position.set(pt.x + (Math.random() * 0.16 - 0.08), pt.y + (Math.random() * 0.16 - 0.08), pt.z + 0.09);
        const sc = 0.65 + Math.random() * 0.8;
        b.scale.setScalar(sc);
        scene.add(b);
        foamBubbles.push({ mesh: b, life: 1 });

        let hitOil = false;
        oils.forEach((o) => {
          if (o.alpha > 0 && Math.hypot(o.x - pt.x, o.y - pt.y) < 0.62) {
            o.alpha = Math.max(0, o.alpha - 0.16);
            o.mesh.material.opacity = 0.36 * o.alpha;
            hitOil = true;
          }
        });
        if (hitOil) {
          if (!mutedRef.current && now - lastFoamTime > 95) {
            sfxRef.current.playFoam();
            lastFoamTime = now;
          }
          const avg = oils.reduce((a, o) => a + (1 - o.alpha), 0) / oils.length;
          const pct = Math.min(100, Math.round(avg * 100));
          setProgressPct(pct);
          if (pct >= 96) {
            if (!mutedRef.current) sfxRef.current.playChime();
            setScore((s) => s + 200);
            oilGroup.visible = false;
            peelGroup.visible = true;
            stageRef.current = 1;
            setStageIdx(1);
            setProgressPct(0);
          }
        }
      } else if (st === 1 && stripApplied) {
        // Use NDC y (-0.6 to +0.55) to smoothly drag the 3D charcoal strip upward!
        const raw = ((ndc.y + 0.55) / 1.1) * 100;
        const nextPct = Math.max(peelPct, Math.min(100, raw));
        if (nextPct > peelPct) {
          peelPct = nextPct;
          update3DStripPeel(peelPct);
          setProgressPct(Math.round(peelPct));
          if (peelPct - lastPeelSfx >= 7) {
            lastPeelSfx = peelPct;
            if (!mutedRef.current) sfxRef.current.playPeelCrack();
            if (navigator.vibrate) navigator.vibrate(14);
            setScore((s) => s + 18);
          }
          if (peelPct >= 99) {
            peelPct = 100;
            update3DStripPeel(100);
            setProgressPct(100);
            if (!mutedRef.current) sfxRef.current.playChime();
            setScore((s) => s + 350);
            if (showToast) showToast('🩹 ลอกสิวเสี้ยน 3 มิติหลุดหมด 36 ตอ! จมูกเนียนกริบ ✨', 'success');
            setTimeout(() => {
              peelGroup.visible = false;
              pimpleGroup.visible = true;
              stageRef.current = 2;
              setStageIdx(2);
              setProgressPct(0);
            }, 750);
          }
        }
      } else if (st === 3 && pt) {
        let absorbedAny = false;
        serums.forEach((sr) => {
          if (!sr.absorbed && Math.hypot(sr.x - pt.x, sr.y - pt.y) < 0.55) {
            sr.absorbed = true;
            sr.mesh.visible = false;
            absorbedAny = true;
          }
        });
        if (absorbedAny) {
          if (!mutedRef.current) sfxRef.current.playFoam();
          setScore((s) => s + 50);
          const doneCnt = serums.filter((s) => s.absorbed).length;
          const ratio = doneCnt / serums.length;
          // Transform 3D skin material into shimmering Glass Skin!
          skinMat.roughness = 0.52 - ratio * 0.36;
          skinMat.clearcoat = 0.12 + ratio * 0.88;
          skinMat.clearcoatRoughness = 0.45 - ratio * 0.35;
          setProgressPct(Math.round(ratio * 100));

          if (doneCnt === serums.length) {
            if (!mutedRef.current) sfxRef.current.playChime();
            const secs = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
            setElapsedSec(secs);
            const bonus = Math.max(60, 500 - secs * 6);
            setScore((prev) => {
              const total = prev + 400 + bonus;
              setBestScore((b) => {
                const nb = Math.max(b, total);
                try { window.localStorage.setItem('iris_spa_3d_best_v1', String(nb)); } catch {}
                return nb;
              });
              return total;
            });
            stageRef.current = 4;
            setStageIdx(4);
            if (showToast) showToast('✨ ผิว 3D Glass Skin ฉ่ำโกลว์ 100% แล้วค่ะ!', 'success');
          }
        }
      }
    };

    const onDown = (e) => {
      isDragging = true;
      const st = stageRef.current;
      const pt = hitSkinPoint(e.clientX, e.clientY);

      if (st === 1 && !stripApplied) {
        stripApplied = true;
        stripMesh.visible = true;
        update3DStripPeel(0);
        setStripAppliedUI(true);
        if (!mutedRef.current) sfxRef.current.playFoam();
        return;
      }

      if (st === 2 && pt) {
        const hit = pimples.find((p) => !p.popped && Math.hypot(p.x - pt.x, p.y - pt.y) < p.r + 0.35);
        if (hit) {
          activePimple = hit;
          extractor.visible = true;
          extractor.position.set(hit.x, hit.y, hit.z + 0.14);
        }
        return;
      }

      handleMoveAt(e.clientX, e.clientY);
    };

    const onMove = (e) => {
      if (!isDragging) return;
      if (stageRef.current === 2) {
        hitSkinPoint(e.clientX, e.clientY);
        return;
      }
      handleMoveAt(e.clientX, e.clientY);
    };

    const onUp = () => {
      isDragging = false;
      activePimple = null;
      extractor.visible = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    // 60 FPS Render & 3D Physics Animation Loop
    let rafId = null;
    const animate = () => {
      const now = Date.now();
      const t = now * 0.001;

      // Smooth 3D camera orbit (Front 3/4 view vs Dramatic Side 3D View!)
      const targetCamX = (sideCamRef.current ? 2.55 : 0.65) + pointerNdcX * 0.35;
      const targetCamY = (sideCamRef.current ? -0.35 : -0.45) + pointerNdcY * 0.25;
      const targetCamZ = sideCamRef.current ? 4.35 : 5.15;
      camera.position.x += (targetCamX - camera.position.x) * 0.07;
      camera.position.y += (targetCamY - camera.position.y) * 0.07;
      camera.position.z += (targetCamZ - camera.position.z) * 0.07;
      camera.lookAt(0, -0.05, 0.72);

      // Animate 3D soap bubbles fading & rising
      for (let i = foamBubbles.length - 1; i >= 0; i--) {
        const b = foamBubbles[i];
        b.life -= 0.022;
        b.mesh.position.z += 0.006;
        b.mesh.material.opacity = Math.max(0, b.life * 0.85);
        if (b.life <= 0) {
          scene.remove(b.mesh);
          b.mesh.material.dispose();
          foamBubbles.splice(i, 1);
        }
      }

      // Stage 3: Smooth 3D Pimple Squeeze & Extrusion Physics
      if (stageRef.current === 2 && activePimple && !activePimple.popped) {
        activePimple.squeeze = Math.min(1, activePimple.squeeze + 0.032);
        const sq = activePimple.squeeze;
        // Press extractor slightly into skin & extrude 3D sebum core straight outward!
        extractor.position.z = activePimple.z + 0.14 - sq * 0.08;
        activePimple.dome.scale.set(
          activePimple.r * (1 + sq * 0.18),
          activePimple.r * (1 + sq * 0.18),
          activePimple.r * (0.85 - sq * 0.25)
        );
        activePimple.core.scale.set(0.8 + sq * 0.3, 0.8 + sq * 0.3, 0.5 + sq * 2.2);
        activePimple.core.position.z = activePimple.r * 0.35 + sq * 0.38;

        if (!mutedRef.current && now - lastSqueezeSfx > 120) {
          sfxRef.current.playSqueeze(sq);
          lastSqueezeSfx = now;
        }

        if (sq >= 1) {
          activePimple.popped = true;
          activePimple.core.visible = false;
          extractor.visible = false;
          if (!mutedRef.current) sfxRef.current.playPop();
          if (navigator.vibrate) navigator.vibrate(40);
          setScore((s) => s + 120);

          // Spawn 3D popped sebum plug flying toward camera with 3D gravity!
          const fly = new THREE.Mesh(
            coreGeo,
            new THREE.MeshPhysicalMaterial({ color: '#fef08a', roughness: 0.2, clearcoat: 0.9 })
          );
          fly.position.set(activePimple.x, activePimple.y, activePimple.z + 0.45);
          scene.add(fly);
          flyingPlugs.push({
            mesh: fly,
            vx: (Math.random() - 0.5) * 0.06,
            vy: 0.08 + Math.random() * 0.04,
            vz: 0.12,
            life: 1,
          });

          activePimple = null;
          const doneCnt = pimples.filter((p) => p.popped).length;
          setProgressPct(Math.round((doneCnt / pimples.length) * 100));
          if (doneCnt === pimples.length) {
            if (!mutedRef.current) sfxRef.current.playChime();
            setScore((s) => s + 280);
            setTimeout(() => {
              pimpleGroup.visible = false;
              serumGroup.visible = true;
              stageRef.current = 3;
              setStageIdx(3);
              setProgressPct(0);
            }, 700);
          }
        }
      }

      // Flatten popped 3D domes smoothly
      pimples.forEach((p) => {
        if (p.popped && p.domeMat.opacity > 0.02) {
          p.dome.scale.z *= 0.9;
          p.domeMat.opacity *= 0.92;
        }
      });

      // Animate 3D flying popped plugs
      for (let i = flyingPlugs.length - 1; i >= 0; i--) {
        const fp = flyingPlugs[i];
        fp.mesh.position.x += fp.vx;
        fp.mesh.position.y += fp.vy;
        fp.mesh.position.z += fp.vz;
        fp.vy -= 0.006;
        fp.mesh.rotation.x += 0.14;
        fp.mesh.rotation.y += 0.11;
        fp.life -= 0.024;
        if (fp.life <= 0) {
          scene.remove(fp.mesh);
          fp.mesh.material.dispose();
          flyingPlugs.splice(i, 1);
        }
      }

      // Gentle float shimmer on 3D serum pearls
      if (stageRef.current === 3) {
        serums.forEach((sr, idx) => {
          if (!sr.absorbed) {
            sr.mesh.position.z = skinSurfaceZ(sr.x, sr.y) + 0.13 + Math.sin(t * 3 + idx) * 0.025;
          }
        });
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
    };
  }, [isOpen, resetTick, showToast]);

  if (!isOpen) return null;

  const currentStage = STAGES[stageIdx] || null;
  const isCompleted = stageIdx === 4;

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[94vh] bg-gradient-to-b from-[#fff1f6] via-[#fff9fb] to-[#eefdf8] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-pink-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 px-5 pt-4 pb-3.5 text-white shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-pink-100 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> IRIS True 3D WebGL Skin Spa
              </div>
              <h2 className="text-lg font-black leading-tight">สปาหน้าใส 3 มิติ ลอกสิวเสี้ยน &amp; กดสิว</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCameraSideAngle((v) => !v)}
                className={`px-2 py-1.5 rounded-full text-[10px] font-black flex items-center gap-1 active:scale-95 ${
                  cameraSideAngle ? 'bg-amber-300 text-amber-950' : 'bg-white/20 text-white'
                }`}
                title="สลับมุมกล้อง 3 มิติ"
              >
                <Orbit size={13} /> 3D
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2.5 text-[11px] font-black">
            <div className="flex items-center gap-1.5">
              <span className="bg-white/25 px-2.5 py-0.5 rounded-full">คะแนน: {score.toLocaleString()}</span>
              <span className="bg-amber-300/90 text-amber-950 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Trophy size={10} /> สูงสุด {bestScore.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {STAGES.map((st, idx) => (
                <span
                  key={st.id}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all ${
                    idx < stageIdx
                      ? 'bg-emerald-400 text-white'
                      : idx === stageIdx
                      ? 'bg-white text-pink-600 scale-110 shadow-xs'
                      : 'bg-white/20 text-white/70'
                  }`}
                >
                  {idx < stageIdx ? '✓' : st.icon}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Instruction & Progress Bar */}
        {!isCompleted && currentStage && (
          <div className="px-4 py-2.5 bg-white/95 border-b border-pink-100 shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-slate-800 mb-1">
              <span className="flex items-center gap-1.5">
                <span className="text-base">{currentStage.icon}</span>
                <span>
                  ขั้นที่ {currentStage.step}/4: {currentStage.title}
                </span>
              </span>
              <span className="text-pink-600">{progressPct}%</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-1.5">
              {stageIdx === 1 && !stripAppliedUI
                ? 'แตะที่จมูก 3 มิติเพื่อแปะแผ่นลอกสิวเสี้ยนชาร์โคล!'
                : stageIdx === 1 && stripAppliedUI
                ? `ลากนิ้วดึงขึ้นช้าๆ! (กดปุ่ม 3D ด้านบนดูมุมข้างได้) หลุดแล้ว ${peeledCountUI}/32 ตอ`
                : currentStage.hint}
            </p>
            <div className="w-full h-2 rounded-full bg-pink-100 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${currentStage.accent} transition-all duration-100`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* True 3D WebGL Viewport */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[336px] aspect-[340/400] rounded-[30px] overflow-hidden shadow-xl border-2 border-pink-200 bg-[#fce8f0] touch-none select-none">
            <div ref={mountRef} className="w-full h-full" />
            {!isCompleted && (
              <div className="absolute top-2.5 left-2.5 bg-black/50 backdrop-blur-xs text-white text-[10px] font-black px-2.5 py-1 rounded-full pointer-events-none">
                🧊 Real-Time 3D WebGL
              </div>
            )}
            {stageIdx === 1 && !stripAppliedUI && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-teal-600/95 text-white text-xs font-black px-4 py-2 rounded-full shadow-lg pointer-events-none animate-bounce whitespace-nowrap">
                แตะจมูกเพื่อแปะแผ่นลอก 🩹
              </div>
            )}
            {stageIdx === 1 && stripAppliedUI && progressPct < 100 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/85 text-white text-xs font-black px-4 py-2 rounded-full shadow-lg pointer-events-none whitespace-nowrap">
                ⬆️ ลากขึ้นช้าๆ เพื่อลอก 3D ({progressPct}%)
              </div>
            )}
          </div>

          {isCompleted && (
            <div className="w-full mt-4 bg-white rounded-3xl p-4 shadow-md border border-pink-200 text-center space-y-3 animate-in zoom-in-95">
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-[11px] font-black px-3 py-1 rounded-full">
                <CheckCircle2 size={13} /> ผิว 3D Glass Skin ฉ่ำโกลว์ 100% ({elapsedSec} วินาที)
              </div>
              <h3 className="text-base font-black text-slate-800">
                🎉 ยอดเยี่ยม! ได้คะแนน {score.toLocaleString()} แต้ม
              </h3>
              <p className="text-xs text-slate-500">
                อยากเคลียร์สิวเสี้ยน กดสิวแบบไม่ช้ำ และเติมผิวฉ่ำโกลว์ของจริง แวะมาให้ทีมผู้เชี่ยวชาญที่ศูนย์ความงามไอริส เกาะสมุย ดูแลนะคะ 💖
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetGame}
                  className="flex-1 py-2.5 rounded-2xl bg-pink-50 text-pink-600 border border-pink-200 text-xs font-black flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <RotateCcw size={14} /> เล่นอีกรอบ
                </button>
                {onGoToBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToBooking();
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Calendar size={14} /> จองทำหน้าจริง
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
