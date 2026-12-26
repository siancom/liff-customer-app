import React, { useEffect, useRef, useState } from 'react';
import {
  Radio,
  Play,
  Pause,
  X,
  Volume2,
  VolumeX,
  SkipForward,
  Loader2,
  Waves,
  Headphones,
  ExternalLink,
} from 'lucide-react';

export const IRIS_RADIO_STATIONS = [
  // 🇹🇭 วิทยุไทยยอดนิยม (Verified 200 OK)
  {
    id: 'cool_93',
    type: 'stream',
    category: 'thai',
    name: 'COOLfahrenheit 93',
    desc: 'เพลงไทยสตริงเพราะๆ ฟังสบายยอดนิยม',
    badge: 'ฮิตสุด 🔥',
    emoji: '🎵',
    logo: 'https://www.google.com/s2/favicons?domain=coolism.net&sz=128',
    url: 'https://coolism-web3rd.cdn.byteark.com/stream/1/',
    color: 'from-sky-400 to-blue-500',
  },
  {
    id: 'great_93',
    type: 'stream',
    category: 'thai',
    name: 'Great 93 FM',
    desc: 'เพลงไทย-สากลเพราะๆ ฟังเพลินต่อเนื่อง',
    badge: 'ฮิต 93',
    emoji: '🎶',
    logo: 'https://static.mytuner.mobi/media/tvos_radios/682/great-online-thailand.5a600f1b.png',
    url: 'https://radio.vpsthai.net/proxy/chydhnxz/stream/1/',
    color: 'from-blue-500 to-indigo-500',
  },
  {
    id: 'top_935',
    type: 'stream',
    category: 'thai',
    name: '93.5 Top Radio FM',
    desc: 'เพลงฮิตติดชาร์ต ฟังเพลินตลอดวัน',
    badge: 'ไทยป๊อป',
    emoji: '📻',
    logo: '',
    url: 'https://a10.asurahosting.com:8250/radio.mp3',
    color: 'from-rose-400 to-pink-500',
  },
  {
    id: 'good_fm',
    type: 'stream',
    category: 'thai',
    name: 'Good FM Thailand',
    desc: 'เพลงเพราะอารมณ์ดี ฟังสบายได้ทุกเวลา',
    badge: 'ฟังสบาย',
    emoji: '🌸',
    logo: '',
    url: 'https://a.hostpleng.cloud/8062/live.mp3',
    color: 'from-emerald-400 to-teal-500',
  },

  // 🎤 ลูกทุ่ง (Verified 200 OK — 7 สถานี!)
  {
    id: 'req_lukthung',
    type: 'stream',
    category: 'lukthung',
    name: 'ลูกทุ่ง 24 ชม. (RequestRadio)',
    desc: 'เพลงลูกทุ่งฮิตติดหู ฟังเพลินทั้งวัน',
    badge: 'ลูกทุ่ง 🎤',
    emoji: '🎤',
    logo: 'https://requestradio.in.th/looktung/wp-content/uploads/2017/10/icon.png',
    url: 'https://ozone2.javmemory.com/Looktung.mp3',
    color: 'from-amber-400 to-yellow-500',
  },
  {
    id: 'sabaidee_radio',
    type: 'stream',
    category: 'lukthung',
    name: 'สบายดี เรดิโอ (ลูกทุ่ง-เพลงฮิต)',
    desc: 'คลื่นลูกทุ่งฟังสบาย เพลงฮิตโดนใจ 24 ชม.',
    badge: 'สบายดี 🌼',
    emoji: '🌼',
    logo: '',
    url: 'https://radio9.plathong.net/7264/stream.mp3',
    color: 'from-teal-400 to-emerald-500',
  },
  {
    id: 'banmai_935',
    type: 'stream',
    category: 'lukthung',
    name: 'FM 93.50 บ้านใหม่ เรดิโอ',
    desc: 'สถานีลูกทุ่งยอดนิยม เพลงเพราะตลอดวัน',
    badge: 'FM 93.5',
    emoji: '🏡',
    logo: 'https://banmairadio.com/images/logo.png',
    url: 'https://radio10.plathong.net/7590/;stream.mp3',
    color: 'from-orange-400 to-amber-500',
  },
  {
    id: 'eingdoi_lukthung',
    type: 'stream',
    category: 'lukthung',
    name: 'ลูกทุ่งอิงดอย Station',
    desc: 'ลูกทุ่ง-เพื่อชีวิต คัดเพลงเพราะตลอด 24 ชม.',
    badge: 'ฮิตลูกทุ่ง',
    emoji: '🌾',
    logo: '',
    url: 'https://inter.lannaradio.com/radio/8000/radio.mp3',
    color: 'from-lime-500 to-emerald-500',
  },
  {
    id: 'molam_kantrum',
    type: 'stream',
    category: 'lukthung',
    name: 'ลูกทุ่งหมอลำ กันตรึม 24 ชม.',
    desc: 'ลูกทุ่งหมอลำมันส์ๆ ฟังเพลิน ม่วนซื่นทั้งวัน',
    badge: 'หมอลำ 🎶',
    emoji: '🪕',
    logo: '',
    url: 'https://inter.lannaradio.com/radio/8040/radio.mp3',
    color: 'from-rose-500 to-orange-500',
  },
  {
    id: 'keangun_radio',
    type: 'stream',
    category: 'lukthung',
    name: 'เขียนกันเรดิโอ (Keangun)',
    desc: 'คลื่นเพลงลูกทุ่ง-เพลงไทยสุดคลาสสิก',
    badge: 'คลาสสิก',
    emoji: '📻',
    logo: 'https://www.keangun.com/sites/default/files/logo_0_0.png',
    url: 'https://radio9.plathong.net/7054/;stream.mp3',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'jakkajee_radio',
    type: 'stream',
    category: 'lukthung',
    name: 'จั๊กจี้ เรดิโอ (ลูกทุ่งอารมณ์ดี)',
    desc: 'รวมเพลงลูกทุ่งสนุกสนาน ฟังเพลินไม่มีเบื่อ',
    badge: 'สนุกสนาน',
    emoji: '😄',
    logo: '',
    url: 'https://inter.lannaradio.com/radio/8020/radio.mp3',
    color: 'from-yellow-500 to-amber-500',
  },

  // 🎸 เพื่อชีวิต & ปักษ์ใต้ (Verified 200 OK — 5 สถานี!)
  {
    id: 'rak_paktai',
    type: 'stream',
    category: 'south',
    name: 'รักษ์ปักษ์ใต้เรดิโอ',
    desc: 'ลูกทุ่งใต้ & เพื่อชีวิตปักษ์ใต้ สไตล์คนใต้แท้ๆ',
    badge: 'ปักษ์ใต้ 🌴',
    emoji: '🎸',
    logo: '',
    url: 'https://radio10.plathong.net/7100/stream.mp3',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'req_forlife',
    type: 'stream',
    category: 'south',
    name: 'เพื่อชีวิต 24 ชม. (RequestRadio)',
    desc: 'รวมเพลงเพื่อชีวิตคลาสสิกและเพื่อชีวิตแดนใต้',
    badge: 'เพื่อชีวิต 🔥',
    emoji: '🪕',
    logo: 'https://requestradio.in.th/forlife/wp-content/uploads/2016/07/icon.png',
    url: 'https://ozone2.javmemory.com/Forlife.mp3',
    color: 'from-orange-500 to-amber-600',
  },
  {
    id: 'phuket_live_895',
    type: 'stream',
    category: 'south',
    name: 'Phuket LIVE 89.5 FM (ภาคใต้)',
    desc: 'คลื่นฮิตแดนใต้ เพลงเพราะและข่าวสารฝั่งอันดามัน',
    badge: 'แดนใต้ 89.5',
    emoji: '🏝️',
    logo: '',
    url: 'https://4118.radio4.thzhost.com/',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'radio_samui',
    type: 'stream',
    category: 'south',
    name: 'Radio Samui Online (เกาะสมุย)',
    desc: 'คลื่นเกาะสมุย Chillout & Beach Lounge 24 ชม.',
    badge: 'สมุย 🏝️',
    emoji: '🌊',
    logo: '',
    url: 'https://stream.mixadance.fm/radiosamui',
    color: 'from-teal-400 to-cyan-500',
  },
  {
    id: 'phuket_global',
    type: 'stream',
    category: 'south',
    name: 'Phuket Global Radio (ภาคใต้)',
    desc: 'เพลงเพราะฟีลเกาะทะเลใต้ ฟังสบายได้ทั้งวัน',
    badge: 'ทะเลใต้ 🌴',
    emoji: '🌴',
    logo: 'https://phuketglobalradio.online/img/icon-512.png',
    url: 'https://radio.spectrummediasolutions.co.uk/listen/phuket_global_radio/radio.mp3',
    color: 'from-sky-500 to-teal-500',
  },

  // 🙏 ธรรมะ & พุทธวจน (Verified 200 OK + Official Buddhawajana Link)
  {
    id: 'watnapp_official',
    type: 'external',
    category: 'dhamma',
    name: 'วิทยุพุทธวจน วัดนาป่าพง (ทางการ)',
    desc: 'เปิดฟังพุทธวจน 24 ชม. จากเว็บไซต์ทางการวัดนาป่าพง',
    badge: 'พุทธวจน 🙏',
    emoji: '☸️',
    logo: 'https://www.google.com/s2/favicons?domain=watnapp.com&sz=128',
    url: 'https://watnapp.com/radio',
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: 'ban_dhamma',
    type: 'stream',
    category: 'dhamma',
    name: 'บ้านธัมมะ (มูลนิธิศึกษาพระพุทธศาสนา)',
    desc: 'สนทนาธรรมและเผยแพร่พระธรรมคำสอน 24 ชม.',
    badge: 'ธรรมะสด 🙏',
    emoji: '🪷',
    logo: 'https://www.google.com/s2/favicons?domain=dhammahome.com&sz=128',
    url: 'https://radio10.plathong.net/7238/;stream.mp3',
    color: 'from-yellow-500 to-amber-500',
  },
  {
    id: 'sangkathan_dhamma',
    type: 'stream',
    category: 'dhamma',
    name: 'สังฆทานธรรม คลื่นขาวชาวพุทธ',
    desc: 'เสียงธรรมเทศนา สวดมนต์ และธรรมะกล่อมใจ',
    badge: 'คลื่นขาว',
    emoji: '🕯️',
    logo: '',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8615',
    color: 'from-amber-400 to-yellow-600',
  },
  {
    id: 'watpa_saingam',
    type: 'stream',
    category: 'dhamma',
    name: 'ธรรมะวัดป่าไทรงาม FM 98.25',
    desc: 'ธรรมะสายวัดป่า ฟังสงบใจ ผ่อนคลาย',
    badge: 'ธรรมะวัดป่า',
    emoji: '🌿',
    logo: '',
    url: 'https://radio10.plathong.net/7110/;stream.mp3',
    color: 'from-teal-500 to-emerald-600',
  },

  // 🎙️ พอดแคสต์ & ทอล์กสาระ (Verified 200 OK + Official Podcast Hub)
  {
    id: 'family_106',
    type: 'stream',
    category: 'podcast',
    name: '106 Family News & Talk',
    desc: 'รายการทอล์ก สาระสุขภาพ ครอบครัว และข่าวเด่น',
    badge: 'ทอล์กสด 🎙️',
    emoji: '🎙️',
    logo: 'https://static.mytuner.mobi/media/tvos_radios/5vfxsvfwzgqm.png',
    url: 'https://radio11.plathong.net/7138/;stream.mp3',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'qfm_97',
    type: 'stream',
    category: 'podcast',
    name: '97 QFM ข่าวสาร & สาระรอบโลก',
    desc: 'ทอล์กข่าวสาร สาระความรู้ และอัปเดตเรื่องน่าสนใจ',
    badge: 'สาระข่าว',
    emoji: '📰',
    logo: '',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8610',
    color: 'from-indigo-500 to-purple-600',
  },
  {
    id: 'thestandard_podcast',
    type: 'external',
    category: 'podcast',
    name: 'THE STANDARD Podcast (ทางการ)',
    desc: 'รวมพอดแคสต์ดัง The Secret Sauce, คำนี้ดี, R U OK',
    badge: 'Podcast 🎧',
    emoji: '🎧',
    logo: 'https://www.google.com/s2/favicons?domain=thestandard.co&sz=128',
    url: 'https://thestandard.co/podcast',
    color: 'from-slate-700 to-slate-900',
  },

  // 🏃 สายวิ่ง & คาเฟ่ชิลล์ (Verified 200 OK)
  {
    id: 'bkk_fm',
    type: 'stream',
    category: 'run',
    name: 'BKK.FM Pop & Beat',
    desc: 'จังหวะสนุกคึกคัก เหมาะสำหรับวิ่งเอาหน้า 🏃‍♀️',
    badge: 'สายวิ่ง 🏃',
    emoji: '⚡',
    logo: 'https://bkk.fm/images/favicons/favicon-32x32.png',
    url: 'https://rsas.bkk.fm/radio',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'radio_red',
    type: 'stream',
    category: 'run',
    name: 'Radio Red Island Hits',
    desc: 'เพลงสากลฮิตฟีลเกาะทะเลใต้ สนุกสดใส',
    badge: 'ฟีลเกาะ 🏝️',
    emoji: '🔥',
    logo: 'https://radioredphuket.com/wp-content/uploads/2025/01/logo-red.png.png',
    url: 'https://stream.chiliradio.app/radiored',
    color: 'from-orange-400 to-rose-500',
  },
  {
    id: 'chili_classics',
    type: 'stream',
    category: 'chill',
    name: 'Chili Classics Thailand',
    desc: 'เพลงสากลคลาสสิกอบอุ่น ฟังเพลินขณะช้อป',
    badge: 'สากลชิลล์',
    emoji: '☕',
    logo: 'https://chiliradio.asia/wp-content/uploads/2021/01/apple-icon-120x120-1.png',
    url: 'https://stream.chiliradio.app/chiliclassics',
    color: 'from-violet-400 to-purple-500',
  },
  {
    id: 'bcr_lounge',
    type: 'stream',
    category: 'chill',
    name: 'Bangkok Community Lounge',
    desc: 'อินดี้ & คาเฟ่เลานจ์สุดโมเดิร์น',
    badge: 'คาเฟ่ ✨',
    emoji: '🎧',
    logo: 'https://unify-fm-bucket.s3.us-west-2.amazonaws.com/bangkok_community_radio_logo.jpg',
    url: 'https://bcr.radiocult.fm/stream',
    color: 'from-indigo-400 to-violet-500',
  },

  // 🌿 สปา & ธรรมชาติเกาะสมุย (Built-in Web Audio, 100% Reliable)
  {
    id: 'spa_ocean',
    type: 'ambient',
    ambientKind: 'ocean',
    category: 'spa',
    name: 'คลื่นทะเลหาดเฉวง สมุย',
    desc: 'เสียงคลื่นทะเลนุ่มๆ ผ่อนคลายสไตล์สปาเกาะสมุย',
    badge: 'สปา 🌊',
    emoji: '🌊',
    logo: '',
    color: 'from-cyan-400 to-teal-500',
  },
  {
    id: 'spa_aroma',
    type: 'ambient',
    ambientKind: 'spa',
    category: 'spa',
    name: 'IRIS Spa Aroma 432Hz',
    desc: 'คลื่นเสียงบำบัดอโรม่านุ่มละมุน ลดความเครียด',
    badge: 'บำบัด 🌿',
    emoji: '🪷',
    logo: '',
    color: 'from-fuchsia-400 to-purple-500',
  },
  {
    id: 'spa_rain',
    type: 'ambient',
    ambientKind: 'rain',
    category: 'spa',
    name: 'ฝนตกเบาๆ ผ่อนคลายก่อนนอน',
    desc: 'เสียงฝนพรำนุ่มๆ ช่วยพักสายตาและหลับสบาย',
    badge: 'หลับสบาย 🌙',
    emoji: '🌧️',
    logo: '',
    color: 'from-slate-400 to-indigo-500',
  },
];

function StationLogo({ station, size = 'md', pulse = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [station?.logo]);

  const sizeClass =
    size === 'lg'
      ? 'w-14 h-14 text-2xl rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 text-base rounded-xl'
      : 'w-11 h-11 text-lg rounded-2xl';

  if (station?.logo && !imgFailed) {
    return (
      <div
        className={`${sizeClass} bg-white border border-purple-100 p-1 flex items-center justify-center shrink-0 shadow-xs overflow-hidden ${
          pulse ? 'ring-2 ring-rose-300' : ''
        }`}
      >
        <img
          src={station.logo}
          alt={station.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} bg-gradient-to-br ${
        station?.color || 'from-purple-400 to-pink-400'
      } text-white flex items-center justify-center shrink-0 shadow-xs ${pulse ? 'animate-pulse' : ''}`}
    >
      {station?.emoji || '🎧'}
    </div>
  );
}

function startAmbientSynth(kind, volume = 0.6) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const master = ctx.createGain();
  master.gain.value = Math.max(0.05, Math.min(1, volume)) * 0.35;
  master.connect(ctx.destination);

  const nodes = [];

  if (kind === 'ocean' || kind === 'rain') {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'ocean' ? 'lowpass' : 'bandpass';
    filter.frequency.value = kind === 'ocean' ? 420 : 1200;
    filter.Q.value = kind === 'ocean' ? 0.7 : 0.6;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.65;

    if (kind === 'ocean') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 0.35;
      lfo.connect(lfoGain);
      lfoGain.connect(waveGain.gain);
      lfo.start();
      nodes.push(lfo);
    }

    noise.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(master);
    noise.start();
    nodes.push(noise);
  } else {
    const freqs = [216, 324, 432, 648];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = idx === 0 ? 0.28 : 0.14 / (idx + 1);

      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 0.1 + idx * 0.05;
      lfoG.gain.value = g.gain.value * 0.4;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      lfo.start();

      osc.connect(g);
      g.connect(master);
      osc.start();
      nodes.push(osc, lfo);
    });
  }

  return {
    setVolume: (v) => {
      master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)) * 0.35, ctx.currentTime, 0.08);
    },
    stop: () => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {}
      });
      ctx.close().catch(() => {});
    },
  };
}

export default function IrisRadioPlayer({ isOpen, onClose, onOpen }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeStation, setActiveStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [errorMsg, setErrorMsg] = useState('');

  const audioRef = useRef(null);
  const synthRef = useRef(null);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    if (synthRef.current) {
      synthRef.current.stop();
      synthRef.current = null;
    }
    setIsPlaying(false);
    setIsBuffering(false);
  };

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  useEffect(() => {
    const effectiveVol = muted ? 0 : volume;
    if (audioRef.current) audioRef.current.volume = effectiveVol;
    if (synthRef.current) synthRef.current.setVolume(effectiveVol);
  }, [volume, muted]);

  const playStation = async (station) => {
    if (!station) return;
    if (station.type === 'external' && station.url) {
      window.open(station.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setErrorMsg('');
    stopAllAudio();
    setActiveStation(station);

    if (station.type === 'ambient') {
      try {
        const synth = startAmbientSynth(station.ambientKind, muted ? 0 : volume);
        synthRef.current = synth;
        setIsPlaying(true);
      } catch {
        setErrorMsg('อุปกรณ์ไม่รองรับเสียงสังเคราะห์');
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    setIsBuffering(true);
    try {
      audio.src = station.url;
      audio.volume = muted ? 0 : volume;
      await audio.play();
      setIsPlaying(true);
      setIsBuffering(false);
    } catch {
      setIsBuffering(false);
      setIsPlaying(false);
      setErrorMsg('เชื่อมต่อสถานีนี้ไม่สำเร็จ ลองเปลี่ยนช่องอื่นดูนะคะ 📻');
    }
  };

  const handleTogglePlay = async () => {
    if (!activeStation) {
      playStation(IRIS_RADIO_STATIONS[0]);
      return;
    }
    if (isPlaying) {
      if (activeStation.type === 'ambient') {
        if (synthRef.current) {
          synthRef.current.stop();
          synthRef.current = null;
        }
        setIsPlaying(false);
      } else if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      playStation(activeStation);
    }
  };

  const handleNextStation = () => {
    const playable = IRIS_RADIO_STATIONS.filter((s) => s.type !== 'external');
    if (!activeStation) {
      playStation(playable[0]);
      return;
    }
    const idx = playable.findIndex((s) => s.id === activeStation.id);
    const next = playable[(idx + 1) % playable.length];
    playStation(next);
  };

  const handleCloseCompletely = () => {
    stopAllAudio();
    setActiveStation(null);
  };

  const filteredStations = IRIS_RADIO_STATIONS.filter(
    (s) => selectedCategory === 'all' || s.category === selectedCategory
  );

  return (
    <>
      <audio
        ref={audioRef}
        playsInline
        onPlaying={() => {
          setIsBuffering(false);
          setIsPlaying(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onError={() => {
          setIsBuffering(false);
          setIsPlaying(false);
          setErrorMsg('สัญญาณสถานีขัดข้องชั่วคราว ลองแตะเปลี่ยนช่องถัดไปนะคะ');
        }}
        className="hidden"
      />

      {/* Persistent Floating Mini Player */}
      {activeStation && !isOpen && (
        <div className="fixed bottom-[82px] left-1/2 -translate-x-1/2 z-[85] w-[calc(100%-24px)] max-w-md animate-in slide-in-from-bottom-4">
          <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-purple-200 shadow-xl shadow-purple-200/50 px-3 py-2 flex items-center gap-2.5">
            <button type="button" onClick={onOpen} className="cursor-pointer shrink-0">
              <StationLogo station={activeStation} size="sm" pulse={isPlaying} />
            </button>
            <button type="button" onClick={onOpen} className="flex-1 min-w-0 text-left cursor-pointer">
              <div className="text-xs font-black text-slate-900 truncate flex items-center gap-1.5">
                {isPlaying && (
                  <span className="inline-flex items-end gap-[2px] h-3 shrink-0">
                    <span className="w-[2.5px] h-2 bg-rose-500 rounded-full animate-bounce" />
                    <span className="w-[2.5px] h-3 bg-purple-500 rounded-full animate-pulse" />
                    <span className="w-[2.5px] h-1.5 bg-teal-500 rounded-full animate-bounce" />
                  </span>
                )}
                <span className="truncate">{activeStation.name}</span>
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {isBuffering ? 'กำลังเชื่อมต่อสัญญาณ...' : isPlaying ? 'กำลังเล่น • แตะเพื่อเปลี่ยนช่อง' : 'หยุดชั่วคราว'}
              </div>
            </button>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="w-8 h-8 rounded-full bg-gradient-to-r from-rose-400 to-purple-500 text-white flex items-center justify-center shadow-xs cursor-pointer"
                aria-label={isPlaying ? 'หยุด' : 'เล่น'}
              >
                {isBuffering ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isPlaying ? (
                  <Pause size={14} className="fill-current" />
                ) : (
                  <Play size={14} className="fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleNextStation}
                className="w-8 h-8 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 flex items-center justify-center cursor-pointer"
                title="ช่องถัดไป"
              >
                <SkipForward size={14} />
              </button>
              <button
                type="button"
                onClick={handleCloseCompletely}
                className="w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center cursor-pointer"
                title="ปิดวิทยุ"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Modern Pastel Radio & Spa Music Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[125] bg-slate-900/45 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
          onClick={onClose}
        >
          <div
            className="w-full sm:max-w-lg max-h-[92vh] bg-gradient-to-b from-[#fff9fc] via-[#f6f3ff] to-[#eefaf7] text-slate-800 rounded-t-[32px] sm:rounded-[32px] border border-purple-200/80 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-purple-100 bg-white/85 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-purple-200">
                  <Headphones size={20} />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900 leading-tight flex items-center gap-1.5">
                    IRIS Radio &amp; Spa Music
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-black">
                      {IRIS_RADIO_STATIONS.length} ช่อง
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    ลูกทุ่ง • เพื่อชีวิตใต้ • ธรรมะ/พุทธวจน • พอดแคสต์ • สปา
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 flex items-center justify-center text-slate-600 cursor-pointer"
                title="พับเก็บเป็นแถบเล็ก (เพลงเล่นต่อ)"
              >
                <X size={18} />
              </button>
            </div>

            {/* Now Playing Card */}
            <div className="px-4 pt-3.5 shrink-0">
              <div className="rounded-3xl bg-white border border-purple-100 p-4 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <StationLogo station={activeStation} size="lg" pulse={isPlaying} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-purple-600 flex items-center gap-1">
                      <Radio size={12} />
                      {isBuffering ? 'กำลังเชื่อมต่อ...' : isPlaying ? 'กำลังออกอากาศสด' : 'เลือกช่องที่ต้องการฟัง'}
                    </div>
                    <div className="text-sm font-black text-slate-900 truncate">
                      {activeStation?.name || 'แตะเลือกสถานีด้านล่าง'}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {activeStation?.desc || 'เปิดเพลงคลอแล้วพับจอไปวิ่งหรือช้อปต่อได้ทันที'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="w-12 h-12 rounded-2xl bg-gradient-to-r from-rose-400 via-pink-500 to-purple-500 text-white flex items-center justify-center shadow-md shadow-pink-200 shrink-0 cursor-pointer active:scale-95 transition-transform"
                  >
                    {isBuffering ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : isPlaying ? (
                      <Pause size={20} className="fill-current" />
                    ) : (
                      <Play size={20} className="fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                {/* Volume Control */}
                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="text-slate-500 hover:text-purple-700 cursor-pointer"
                  >
                    {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    className="flex-1 accent-purple-500 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                  />
                  {activeStation && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-[10.5px] font-black text-purple-600 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-full cursor-pointer"
                    >
                      พับฟังต่อ ↘
                    </button>
                  )}
                </div>

                {errorMsg && (
                  <div className="text-[11px] font-bold text-rose-600 bg-rose-50 rounded-xl px-3 py-1.5">
                    {errorMsg}
                  </div>
                )}
              </div>
            </div>

            {/* Category Tabs */}
            <div className="px-4 pt-3 pb-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {[
                { id: 'all', label: `ทั้งหมด (${IRIS_RADIO_STATIONS.length})` },
                { id: 'lukthung', label: '🎤 ลูกทุ่ง (7)' },
                { id: 'south', label: '🎸 เพื่อชีวิต/ใต้ (5)' },
                { id: 'dhamma', label: '🙏 ธรรมะ/พุทธวจน (4)' },
                { id: 'podcast', label: '🎙️ พอดแคสต์/สาระ (3)' },
                { id: 'thai', label: '🇹🇭 วิทยุไทย (4)' },
                { id: 'run', label: '🏃 สายวิ่ง (2)' },
                { id: 'chill', label: '☕ ชิลล์ (2)' },
                { id: 'spa', label: '🌿 สปา (3)' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-black whitespace-nowrap cursor-pointer transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xs'
                      : 'bg-white border border-purple-100 text-slate-600 hover:bg-purple-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Station List */}
            <div className="flex-1 overflow-y-auto px-4 py-2.5 space-y-2 pb-6">
              {filteredStations.map((st) => {
                const isCurrent = activeStation?.id === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => playStation(st)}
                    className={`w-full text-left rounded-2xl p-3 border transition-all flex items-center gap-3 cursor-pointer ${
                      isCurrent
                        ? 'bg-purple-50 border-purple-300 shadow-sm'
                        : 'bg-white/95 hover:bg-white border-purple-100/80'
                    }`}
                  >
                    <StationLogo station={st} size="md" pulse={isCurrent && isPlaying} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <span className="truncate">{st.name}</span>
                        <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-purple-100/80 text-purple-700 shrink-0">
                          {st.badge}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{st.desc}</div>
                    </div>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isCurrent && isPlaying
                          ? 'bg-rose-500 text-white'
                          : 'bg-purple-50 text-purple-600'
                      }`}
                    >
                      {st.type === 'external' ? (
                        <ExternalLink size={14} />
                      ) : isCurrent && isBuffering ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : isCurrent && isPlaying ? (
                        <Waves size={14} className="animate-pulse" />
                      ) : (
                        <Play size={14} className="fill-current ml-0.5" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
