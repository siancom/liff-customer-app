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
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

// 🎵 Clinical ASMR Audio (Lancet Click, Squeeze Tension, Juicy Pop, Cooling Gel, Wrong Tool Buzz)
function createClinicAsmrAudio() {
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
    playLancet() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.035);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    },
    playSqueeze(p = 0.5) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120 + p * 200, now);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    },
    playPop() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.13);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    },
    playGel() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    },
    playWarn() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.setValueAtTime(150, now + 0.08);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    },
    playWin() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        g.gain.setValueAtTime(0.13, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.3);
      });
    },
  };
}

const TOOLS = [
  {
    id: 'lancet',
    icon: '🪡',
    name: 'เข็มเปิดหัว',
    short: 'สะกิดสิวหัวปิด',
    color: 'from-sky-500 to-cyan-500',
  },
  {
    id: 'extractor',
    icon: '🔧',
    name: 'ไม้กดสิว',
    short: 'กดค้างบีบหัวออก',
    color: 'from-rose-500 to-pink-500',
  },
  {
    id: 'gel',
    icon: '🧴',
    name: 'เจลแต้ม IRIS',
    short: 'ลดอักเสบ/รอยแดง',
    color: 'from-emerald-500 to-teal-500',
  },
];

// Real Clinical Acne Types Reference
const ACNE_TYPES = {
  open_comedone: {
    label: 'สิวหัวดำ (Open Comedone)',
    guide: 'ใช้ 🔧 ไม้กดสิว กดค้างเพื่อดันหัวไขมันออกทั้งราก',
    domeColor: '#d99e82',
    coreColor: '#261b17',
    rootColor: '#f7e49c',
  },
  closed_comedone: {
    label: 'สิวหัวปิด (Closed Comedone)',
    guide: '1) ใช้ 🪡 เข็มเปิดหัวสะกิดก่อน → 2) ใช้ 🔧 ไม้กดสิวบีบออก',
    domeColor: '#f5d2be',
    coreColor: '#fffbeb',
    rootColor: '#fef9c3',
  },
  pustule: {
    label: 'สิวหัวหนอง (Pustule)',
    guide: '1) ใช้ 🔧 ไม้กดสิวกดระบายหัวหนอง → 2) ทา 🧴 เจลแต้ม IRIS ลดแดง',
    domeColor: '#e11d48',
    coreColor: '#fef08a',
    rootColor: '#fde047',
  },
  papule: {
    label: 'สิวอักเสบไม่มีหัว (Papule/Cyst)',
    guide: 'ห้ามกด! ใช้ 🧴 เจลแต้ม IRIS ทาปลอบประโลมให้ยุบลง',
    domeColor: '#be123c',
    coreColor: '#be123c',
    rootColor: '#be123c',
  },
};

function cheekSurfaceZ(x, y) {
  return Math.max(0, 0.72 - 0.068 * (x * x + y * y * 0.85)) + 0.08 * Math.sin(x * 0.8) * Math.cos(y * 0.7);
}

function buildMacroCheekSkinMaps() {
  const size = 1024;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const g = cCtx.createRadialGradient(size * 0.48, size * 0.46, 30, size * 0.5, size * 0.5, size * 0.62);
  g.addColorStop(0, '#f4cfb7');
  g.addColorStop(0.5, '#e5b598');
  g.addColorStop(1, '#c98e6e');
  cCtx.fillStyle = g;
  cCtx.fillRect(0, 0, size, size);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 8500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.7 + Math.random() * 1.5;
    const pore = Math.random() > 0.35;
    bCtx.fillStyle = pore ? 'rgba(42,42,42,0.45)' : 'rgba(205,205,205,0.25)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
    cCtx.fillStyle = pore ? 'rgba(130,68,42,0.055)' : 'rgba(255,244,235,0.05)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const colorTex = new THREE.CanvasTexture(cCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const bumpTex = new THREE.CanvasTexture(bCanvas);
  return { colorTex, bumpTex };
}

function generateCaseAcneList() {
  return [
    { id: 'a1', type: 'open_comedone', x: -1.15, y: 0.85, r: 0.24 },
    { id: 'a2', type: 'closed_comedone', x: 0.95, y: 0.92, r: 0.26 },
    { id: 'a3', type: 'pustule', x: -0.15, y: 0.18, r: 0.29 },
    { id: 'a4', type: 'papule', x: 1.12, y: -0.25, r: 0.3 },
    { id: 'a5', type: 'open_comedone', x: -1.12, y: -0.65, r: 0.25 },
    { id: 'a6', type: 'closed_comedone', x: 0.05, y: -0.95, r: 0.26 },
    { id: 'a7', type: 'pustule', x: 1.02, y: -1.02, r: 0.27 },
    { id: 'a8', type: 'papule', x: -0.82, y: 0.12, r: 0.27 },
  ];
}

export default function IrisAcneExtractionGameModal({ isOpen, onClose, onGoToBooking, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createClinicAsmrAudio();

  const mountRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [selectedTool, setSelectedTool] = useState('extractor');
  const [cameraSide, setCameraSide] = useState(false);
  const [score, setScore] = useState(0);
  const [clearedCount, setClearedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(8);
  const [clinicalTip, setClinicalTip] = useState({
    type: 'info',
    title: 'เลือกเครื่องมือให้ตรงประเภทสิว!',
    text: 'แตะดูหรือเลือกเครื่องมือด้านล่าง: 🪡 เข็มเปิดหัว (สิวหัวปิด) • 🔧 ไม้กดสิว (สิวหัวดำ/หัวหนอง) • 🧴 เจล IRIS (สิวอักเสบไม่มีหัว/ลดแดง)',
  });
  const [completed, setCompleted] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const toolRef = useRef('extractor');
  const mutedRef = useRef(false);
  const sideRef = useRef(false);

  useEffect(() => {
    toolRef.current = selectedTool;
  }, [selectedTool]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    sideRef.current = cameraSide;
  }, [cameraSide]);

  const resetGame = useCallback(() => {
    setScore(0);
    setClearedCount(0);
    setCompleted(false);
    setSelectedTool('extractor');
    setClinicalTip({
      type: 'info',
      title: 'เริ่มเคสเคลียร์สิว 8 จุด (4 ประเภทสิวจริง)',
      text: 'เลือกเครื่องมือให้ถูกประเภทสิว: 🪡 เปิดหัวสิวหัวปิด • 🔧 กดค้างบีบสิวหัวดำ/หนอง • 🧴 ทาเจลลดสิวอักเสบไม่มีหัว',
    });
    setResetTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!isOpen || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 390;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1a141c');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0.55, -0.45, 4.45);
    camera.lookAt(0, -0.05, 0.65);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Clinical Macro Studio Lights
    scene.add(new THREE.HemisphereLight('#fff6f0', '#5a3c34', 0.9));
    const key = new THREE.DirectionalLight('#fffaf5', 1.6);
    key.position.set(2.6, 3.4, 4.8);
    key.castShadow = true;
    scene.add(key);
    const rim = new THREE.DirectionalLight('#ffd6e4', 1.1);
    rim.position.set(-3.2, 1.4, 2.0);
    scene.add(rim);

    // 1. High-Res 3D Cheek Skin Surface
    const { colorTex, bumpTex } = buildMacroCheekSkinMaps();
    const skinGeo = new THREE.PlaneGeometry(5.0, 5.0, 80, 80);
    const sp = skinGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      sp.setZ(i, cheekSurfaceZ(sp.getX(i), sp.getY(i)));
    }
    skinGeo.computeVertexNormals();
    const skinMat = new THREE.MeshPhysicalMaterial({
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.038,
      roughness: 0.45,
      clearcoat: 0.16,
      clearcoatRoughness: 0.4,
    });
    const skinMesh = new THREE.Mesh(skinGeo, skinMat);
    skinMesh.receiveShadow = true;
    scene.add(skinMesh);

    // 2. Build 8 Realistic 3D Acne Lesions across 4 Clinical Types
    const caseItems = generateCaseAcneList();
    setTotalCount(caseItems.length);

    const domeGeo = new THREE.SphereGeometry(1, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.65);
    domeGeo.rotateX(Math.PI / 2);
    const coreGeo = new THREE.CapsuleGeometry(0.06, 0.24, 8, 12);
    coreGeo.rotateX(Math.PI / 2);
    const haloGeo = new THREE.CircleGeometry(1, 24);

    const lesions = caseItems.map((item) => {
      const cfg = ACNE_TYPES[item.type];
      const z = cheekSurfaceZ(item.x, item.y);
      const wrap = new THREE.Group();
      wrap.position.set(item.x, item.y, z - 0.03);

      // Inflammation redness halo on skin
      const haloOpacity = item.type === 'papule' ? 0.55 : item.type === 'pustule' ? 0.45 : item.type === 'closed_comedone' ? 0.12 : 0.18;
      const haloMat = new THREE.MeshBasicMaterial({
        color: item.type === 'open_comedone' ? '#8c5338' : '#e11d48',
        transparent: true,
        opacity: haloOpacity,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.scale.setScalar(item.r * 1.65);
      halo.position.z = 0.035;
      wrap.add(halo);

      // 3D Raised Skin Dome
      const domeMat = new THREE.MeshPhysicalMaterial({
        color: cfg.domeColor,
        roughness: item.type === 'pustule' ? 0.22 : 0.35,
        clearcoat: item.type === 'pustule' ? 0.8 : 0.35,
        transparent: true,
        opacity: 0.96,
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      const heightRatio = item.type === 'open_comedone' ? 0.45 : item.type === 'papule' ? 0.95 : 0.82;
      dome.scale.set(item.r, item.r, item.r * heightRatio);
      dome.castShadow = true;
      wrap.add(dome);

      // 3D Core / Plug (visible for open_comedone & pustule; hidden under skin for closed_comedone until lanced!)
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: cfg.rootColor,
        roughness: 0.24,
        clearcoat: 0.85,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.z = item.r * 0.28;
      core.scale.set(0.85, 0.85, 0.55);
      core.visible = item.type === 'open_comedone' || item.type === 'pustule';
      wrap.add(core);

      // Dark oxidized cap specifically for Open Comedone (Blackhead)
      let darkCap = null;
      if (item.type === 'open_comedone') {
        darkCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 12, 10),
          new THREE.MeshStandardMaterial({ color: '#1b1411', roughness: 0.45 })
        );
        darkCap.position.z = item.r * 0.48;
        wrap.add(darkCap);
      }

      // Cooling green IRIS Gel dome (shown when gel is applied)
      const gelMat = new THREE.MeshPhysicalMaterial({
        color: '#34d399',
        roughness: 0.08,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0,
      });
      const gelMesh = new THREE.Mesh(domeGeo, gelMat);
      gelMesh.scale.set(item.r * 1.15, item.r * 1.15, item.r * 0.55);
      gelMesh.position.z = 0.03;
      wrap.add(gelMesh);

      scene.add(wrap);

      return {
        ...item,
        z,
        wrap,
        halo,
        haloMat,
        dome,
        domeMat,
        core,
        darkCap,
        gelMesh,
        gelMat,
        lanced: item.type !== 'closed_comedone',
        extracted: item.type === 'papule', // papule doesn't get extracted
        gelApplied: false,
        done: false,
        squeeze: 0,
      };
    });

    // 3. Three Realistic 3D Clinical Tools
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.95, roughness: 0.12 });

    // Tool A: 3D Comedone Extractor Loop
    const extractorTool = new THREE.Group();
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 12, 28), chromeMat);
    const eShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 16), chromeMat);
    eShaft.position.set(0.95, -0.75, 0.35);
    eShaft.rotation.set(-0.28, 0, Math.PI * 0.32);
    extractorTool.add(loop, eShaft);
    extractorTool.visible = false;
    scene.add(extractorTool);

    // Tool B: 3D Sterile Lancet Needle
    const lancetTool = new THREE.Group();
    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.55, 12), chromeMat);
    needle.rotation.x = -Math.PI / 2;
    needle.position.z = 0.28;
    const lGrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 1.4, 14),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35 })
    );
    lGrip.rotation.x = Math.PI / 2;
    lGrip.position.z = 1.1;
    lancetTool.add(needle, lGrip);
    lancetTool.visible = false;
    scene.add(lancetTool);

    const flyingPlugs = [];

    // Raycasting & Interaction
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let activeLesion = null;
    let pointerNdcX = 0;
    let pointerNdcY = 0;
    let lastSqSfx = 0;

    const markLesionDone = (l, msg) => {
      l.done = true;
      setScore((s) => s + 120);
      const count = lesions.filter((x) => x.done).length;
      setClearedCount(count);
      setClinicalTip({
        type: 'success',
        title: `✅ เคลียร์ ${ACNE_TYPES[l.type].label} สำเร็จ!`,
        text: msg,
      });
      if (count === lesions.length) {
        if (!mutedRef.current) sfxRef.current.playWin();
        setCompleted(true);
        if (showToast) showToast('🎉 เคลียร์สิวครบทั้ง 8 จุดอย่างถูกวิธีตามหลักคลินิก! ผิวเนียนไม่ช้ำ 100%', 'success');
      }
    };

    const getHitLesion = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdcX = ndc.x;
      pointerNdcY = ndc.y;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(skinMesh);
      if (hits.length === 0) return null;
      const pt = hits[0].point;
      return lesions.find((l) => !l.done && Math.hypot(l.x - pt.x, l.y - pt.y) < l.r + 0.28) || null;
    };

    const onDown = (e) => {
      const l = getHitLesion(e.clientX, e.clientY);
      if (!l) return;
      const tool = toolRef.current;
      const info = ACNE_TYPES[l.type];

      // 1. LANCET TOOL
      if (tool === 'lancet') {
        if (l.type === 'closed_comedone' && !l.lanced) {
          l.lanced = true;
          l.core.visible = true;
          lancetTool.visible = true;
          lancetTool.position.set(l.x, l.y, l.z + 0.08);
          setTimeout(() => { lancetTool.visible = false; }, 220);
          if (!mutedRef.current) sfxRef.current.playLancet();
          if (navigator.vibrate) navigator.vibrate(15);
          setScore((s) => s + 50);
          setClinicalTip({
            type: 'info',
            title: `🪡 เปิดหัว ${info.label} แล้ว!`,
            text: 'เปลี่ยนเป็น 🔧 ไม้กดสิว แล้วกดค้างเพื่อบีบหัวไขมันออกมาได้เลยค่ะ',
          });
        } else if (l.type === 'papule') {
          if (!mutedRef.current) sfxRef.current.playWarn();
          setClinicalTip({
            type: 'warn',
            title: '⚠️ ห้ามใช้เข็มเจาะสิวอักเสบไม่มีหัว!',
            text: 'สิวไต/สิวอักเสบไม่มีหัวเสี่ยงติดเชื้อและเป็นหลุมสิว ให้เปลี่ยนเป็น 🧴 เจลแต้ม IRIS ทาลดอักเสบแทนค่ะ',
          });
        } else {
          if (!mutedRef.current) sfxRef.current.playWarn();
          setClinicalTip({
            type: 'warn',
            title: `${info.label}`,
            text: info.guide,
          });
        }
        return;
      }

      // 2. EXTRACTOR TOOL (HOLD TO SQUEEZE)
      if (tool === 'extractor') {
        if (l.type === 'papule') {
          if (!mutedRef.current) sfxRef.current.playWarn();
          setClinicalTip({
            type: 'warn',
            title: '⚠️ ห้ามกดสิวอักเสบไม่มีหัว (Papule)!',
            text: 'การบีบสิวไม่มีหัวทำให้เนื้อเยื่อช้ำและทิ้งรอยดำ ให้เลือก 🧴 เจลแต้ม IRIS ทาปลอบประโลมแทนค่ะ',
          });
          return;
        }
        if (l.type === 'closed_comedone' && !l.lanced) {
          if (!mutedRef.current) sfxRef.current.playWarn();
          setClinicalTip({
            type: 'warn',
            title: '⚠️ สิวหัวปิดยังไม่มีทางออก!',
            text: 'ต้องใช้ 🪡 เข็มเปิดหัว สะกิดเปิดปากรูขุมขนเบาๆ ก่อน ไม่งั้นกดไม่ออกและผิวช้ำค่ะ',
          });
          return;
        }
        if (l.extracted) {
          setClinicalTip({
            type: 'info',
            title: 'ระบายหัวหนองออกหมดแล้ว!',
            text: 'เลือก 🧴 เจลแต้ม IRIS แตะปลอบประโลมเพื่อลดรอยแดงให้ครบขั้นตอนค่ะ',
          });
          return;
        }
        activeLesion = l;
        extractorTool.visible = true;
        extractorTool.position.set(l.x, l.y, l.z + 0.14);
        setClinicalTip({
          type: 'info',
          title: `🔧 กำลังกด ${info.label}...`,
          text: 'กดค้างไว้จนหัวไขมันยืดหลุดออกมาจนสุด (POP!)',
        });
        return;
      }

      // 3. IRIS HERBAL ACNE GEL TOOL
      if (tool === 'gel') {
        if (l.type === 'papule') {
          l.gelApplied = true;
          l.gelMat.opacity = 0.72;
          if (!mutedRef.current) sfxRef.current.playGel();
          if (navigator.vibrate) navigator.vibrate(20);
          markLesionDone(l, 'ทาเจลสมุนไพร IRIS ลดการอักเสบและบวมแดงอย่างปลอดภัย ไม่ทิ้งรอยช้ำค่ะ');
        } else if (l.type === 'pustule' && l.extracted) {
          l.gelApplied = true;
          l.gelMat.opacity = 0.72;
          if (!mutedRef.current) sfxRef.current.playGel();
          if (navigator.vibrate) navigator.vibrate(20);
          markLesionDone(l, 'เคลียร์หัวหนอง + ทาเจลลดรอยแดงครบขั้นตอนมาตรฐานคลินิก!');
        } else {
          if (!mutedRef.current) sfxRef.current.playWarn();
          setClinicalTip({
            type: 'warn',
            title: `${info.label}`,
            text: info.guide,
          });
        }
      }
    };

    const onMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onUp = () => {
      activeLesion = null;
      extractorTool.visible = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = null;
    const animate = () => {
      const now = Date.now();

      // Smooth 3D camera sway / side view
      const tx = (sideRef.current ? 2.25 : 0.55) + pointerNdcX * 0.3;
      const ty = (sideRef.current ? -0.3 : -0.45) + pointerNdcY * 0.22;
      const tz = sideRef.current ? 3.85 : 4.45;
      camera.position.x += (tx - camera.position.x) * 0.08;
      camera.position.y += (ty - camera.position.y) * 0.08;
      camera.position.z += (tz - camera.position.z) * 0.08;
      camera.lookAt(0, -0.05, 0.65);

      // Hold-to-squeeze extrusion physics
      if (activeLesion && !activeLesion.extracted) {
        activeLesion.squeeze = Math.min(1, activeLesion.squeeze + 0.032);
        const sq = activeLesion.squeeze;
        extractorTool.position.z = activeLesion.z + 0.14 - sq * 0.08;
        activeLesion.dome.scale.set(
          activeLesion.r * (1 + sq * 0.16),
          activeLesion.r * (1 + sq * 0.16),
          activeLesion.r * (0.82 - sq * 0.28)
        );
        activeLesion.core.scale.set(0.85 + sq * 0.28, 0.85 + sq * 0.28, 0.55 + sq * 2.4);
        activeLesion.core.position.z = activeLesion.r * 0.28 + sq * 0.42;
        if (activeLesion.darkCap) {
          activeLesion.darkCap.position.z = activeLesion.r * 0.48 + sq * 0.66;
        }

        if (!mutedRef.current && now - lastSqSfx > 110) {
          sfxRef.current.playSqueeze(sq);
          lastSqSfx = now;
        }

        if (sq >= 1) {
          activeLesion.extracted = true;
          activeLesion.core.visible = false;
          if (activeLesion.darkCap) activeLesion.darkCap.visible = false;
          extractorTool.visible = false;
          if (!mutedRef.current) sfxRef.current.playPop();
          if (navigator.vibrate) navigator.vibrate(40);

          // Launch 3D popped plug toward camera!
          const cfg = ACNE_TYPES[activeLesion.type];
          const fly = new THREE.Mesh(
            coreGeo,
            new THREE.MeshPhysicalMaterial({ color: cfg.rootColor, roughness: 0.22, clearcoat: 0.9 })
          );
          fly.position.set(activeLesion.x, activeLesion.y, activeLesion.z + 0.5);
          scene.add(fly);
          flyingPlugs.push({
            mesh: fly,
            vx: (Math.random() - 0.5) * 0.06,
            vy: 0.09 + Math.random() * 0.04,
            vz: 0.13,
            life: 1,
          });

          const finished = activeLesion;
          activeLesion = null;

          if (finished.type === 'pustule') {
            setScore((s) => s + 70);
            setClinicalTip({
              type: 'info',
              title: '💥 ระบายหัวหนองออกหมดแล้ว!',
              text: 'ขั้นตอนสุดท้าย: แตะเลือก 🧴 เจลแต้ม IRIS ทาลงจุดนี้เพื่อลดรอยแดงและฆ่าเชื้อค่ะ',
            });
          } else {
            markLesionDone(finished, 'หัวไขมันหลุดออกทั้งราก รูขุมขนสะอาดเนียนเรียบ!');
          }
        }
      }

      // Smoothly flatten & calm cleared lesions
      lesions.forEach((l) => {
        if (l.done) {
          l.dome.scale.z *= 0.92;
          l.domeMat.opacity *= 0.93;
          l.haloMat.opacity *= 0.93;
          if (l.gelApplied) {
            l.gelMat.opacity *= 0.96;
          }
        }
      });

      // Flying 3D plugs
      for (let i = flyingPlugs.length - 1; i >= 0; i--) {
        const fp = flyingPlugs[i];
        fp.mesh.position.x += fp.vx;
        fp.mesh.position.y += fp.vy;
        fp.mesh.position.z += fp.vz;
        fp.vy -= 0.006;
        fp.mesh.rotation.x += 0.14;
        fp.mesh.rotation.y += 0.12;
        fp.life -= 0.024;
        if (fp.life <= 0) {
          scene.remove(fp.mesh);
          fp.mesh.material.dispose();
          flyingPlugs.splice(i, 1);
        }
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

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[95vh] bg-gradient-to-b from-[#1f1620] via-[#261b26] to-[#171922] text-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-white/10 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-900 via-pink-800 to-fuchsia-900 px-5 pt-4 pb-3 shrink-0 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-pink-200 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> IRIS 3D Clinical Acne Simulator
              </div>
              <h2 className="text-lg font-black leading-tight">🎯 เกมกดสิวสมจริง (4 ประเภทสิว)</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCameraSide((s) => !s)}
                className={`px-2 py-1.5 rounded-full text-[10px] font-black flex items-center gap-1 active:scale-95 ${
                  cameraSide ? 'bg-amber-300 text-amber-950' : 'bg-white/15 text-white'
                }`}
              >
                <Orbit size={12} /> 3D
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2.5 text-[11px] font-black">
            <span className="bg-white/15 px-2.5 py-0.5 rounded-full">
              เคลียร์แล้ว: {clearedCount}/{totalCount} จุด
            </span>
            <span className="bg-amber-300 text-amber-950 px-2.5 py-0.5 rounded-full">
              คะแนน: {score.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Clinical Guide / Warning Banner */}
        <div
          className={`px-4 py-2.5 text-xs shrink-0 border-b border-white/10 ${
            clinicalTip.type === 'warn'
              ? 'bg-rose-500/25 text-rose-100'
              : clinicalTip.type === 'success'
              ? 'bg-emerald-500/25 text-emerald-100'
              : 'bg-white/5 text-slate-200'
          }`}
        >
          <p className="font-black flex items-center gap-1.5 text-[11px]">
            {clinicalTip.type === 'warn' && <AlertCircle size={13} className="text-rose-300 shrink-0" />}
            {clinicalTip.title}
          </p>
          <p className="text-[10px] opacity-90 mt-0.5 leading-snug">{clinicalTip.text}</p>
        </div>

        {/* 3D Viewport + Tool Tray */}
        <div className="flex-1 overflow-y-auto p-3.5 flex flex-col items-center">
          <div className="relative w-full max-w-[345px] aspect-[340/380] rounded-[26px] overflow-hidden shadow-2xl border border-white/15 bg-[#1a141c] touch-none select-none">
            <div ref={mountRef} className="w-full h-full" />
            <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-md text-pink-200 text-[9px] font-black px-2.5 py-1 rounded-full border border-white/10 pointer-events-none">
              ⚫ หัวดำ • ⚪ หัวปิด • 🟡 หัวหนอง • 🔴 ไม่มีหัว
            </div>
          </div>

          {/* Clinical Tool Selector */}
          {!completed ? (
            <div className="w-full max-w-[345px] grid grid-cols-3 gap-2 mt-3">
              {TOOLS.map((t) => {
                const active = selectedTool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTool(t.id)}
                    className={`p-2.5 rounded-2xl border text-center transition-all active:scale-95 ${
                      active
                        ? `bg-gradient-to-br ${t.color} text-white border-white/40 shadow-lg scale-[1.03]`
                        : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <div className="text-xl leading-none">{t.icon}</div>
                    <div className="text-[11px] font-black mt-1">{t.name}</div>
                    <div className={`text-[9px] mt-0.5 ${active ? 'text-white/90' : 'text-slate-400'}`}>
                      {t.short}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="w-full max-w-[345px] mt-3 bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/15 text-center space-y-2.5 animate-in zoom-in-95">
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/25 text-emerald-300 text-[11px] font-black px-3 py-1 rounded-full">
                <CheckCircle2 size={13} /> เคลียร์สิวถูกหลักคลินิกครบ 8 จุด! ({score.toLocaleString()} แต้ม)
              </div>
              <p className="text-[11px] text-slate-300">
                เคลียร์สิวอุดตัน-สิวอักเสบของจริงแบบไม่ทิ้งรอยช้ำ จองคอร์สเคลียร์สิวที่ศูนย์ความงามไอริส สมุย ได้เลยค่ะ
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetGame}
                  className="flex-1 py-2.5 rounded-2xl bg-white/15 text-white text-xs font-black flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <RotateCcw size={14} /> เล่นเคสใหม่
                </button>
                {onGoToBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToBooking();
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Calendar size={14} /> จองเคลียร์สิวจริง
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
