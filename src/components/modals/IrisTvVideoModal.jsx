import React, { useEffect, useState } from 'react';
import {
  X,
  Tv,
  Search,
  Play,
  Loader2,
  ExternalLink,
  Film,
  Radio,
  Sparkles,
} from 'lucide-react';

const SEARCH_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/searchYouTubeClips';

const THAI_TV_CHANNELS = [
  {
    id: 'thairath32',
    ch: '32',
    name: 'ไทยรัฐทีวี 32',
    desc: 'ข่าวสด 24 ชม. & รายการดัง',
    query: 'ไทยรัฐทีวี 32 สด',
    logo: 'https://www.google.com/s2/favicons?domain=thairath.co.th&sz=128',
    color: 'from-emerald-500 to-green-600',
  },
  {
    id: 'thaipbs3',
    ch: '3',
    name: 'Thai PBS ช่อง 3',
    desc: 'ทีวีสาธารณะ ข่าว สารคดี 24 ชม.',
    query: 'Thai PBS Live สด',
    logo: 'https://www.google.com/s2/favicons?domain=thaipbs.or.th&sz=128',
    color: 'from-orange-500 to-amber-500',
  },
  {
    id: 'amarintv34',
    ch: '34',
    name: 'อมรินทร์ทีวี 34',
    desc: 'ทุบโต๊ะข่าว & ข่าวสดออนไลน์',
    query: 'อมรินทร์ทีวี 34 สด',
    logo: 'https://www.google.com/s2/favicons?domain=amarintv.com&sz=128',
    color: 'from-sky-500 to-blue-600',
  },
  {
    id: 'pptv36',
    ch: '36',
    name: 'PPTV HD 36',
    desc: 'ข่าวสด กีฬา และรายการวาไรตี้',
    query: 'PPTV HD 36 สด',
    logo: 'https://www.google.com/s2/favicons?domain=pptvhd36.com&sz=128',
    color: 'from-blue-600 to-indigo-600',
  },
  {
    id: 'ch3plus',
    ch: '33',
    name: 'เรื่องเล่าเช้านี้ / ข่าวช่อง 3',
    desc: 'เกาะติดข่าวเด่น 3Plus News',
    query: 'เรื่องเล่าเช้านี้ สด',
    logo: 'https://www.google.com/s2/favicons?domain=ch3plus.com&sz=128',
    color: 'from-rose-500 to-red-600',
  },
  {
    id: 'tnn16',
    ch: '16',
    name: 'TNN ช่อง 16',
    desc: 'ข่าวเศรษฐกิจ โลก และข่าวด่วน 24 ชม.',
    query: 'TNN16 LIVE สด',
    logo: 'https://www.google.com/s2/favicons?domain=tnnthailand.com&sz=128',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'nation22',
    ch: '22',
    name: 'เนชั่นทีวี 22',
    desc: 'ข่าวสด วิเคราะห์ข่าวการเมือง-เศรษฐกิจ',
    query: 'NationTV 22 สด',
    logo: 'https://www.google.com/s2/favicons?domain=nationtv.tv&sz=128',
    color: 'from-red-600 to-rose-700',
  },
  {
    id: 'workpoint23',
    ch: '23',
    name: 'Workpoint 23',
    desc: 'ข่าวเวิร์คพอยท์ & ความบันเทิง',
    query: 'ข่าวเวิร์คพอยท์ 23 สด',
    logo: 'https://www.google.com/s2/favicons?domain=workpointtv.com&sz=128',
    color: 'from-teal-500 to-cyan-600',
  },
  {
    id: 'one31',
    ch: '31',
    name: 'ช่องวัน 31 (ข่าววันนิวส์)',
    desc: 'ข่าววันนิวส์ & ละครดังช่องวัน',
    query: 'ข่าวช่องวัน 31 สด',
    logo: 'https://www.google.com/s2/favicons?domain=one31.net&sz=128',
    color: 'from-indigo-600 to-purple-600',
  },
];

const QUICK_CLIP_TAGS = [
  '✨ วิธีดูแลผิวหน้าใส',
  '🏃 ท่าวอร์มอัพก่อนวิ่ง',
  '🎤 เพลงลูกทุ่งฮิต',
  '🎸 เพลงเพื่อชีวิตปักษ์ใต้',
  '🙏 ธรรมะพุทธวจน',
  '🏝️ เที่ยวเกาะสมุย',
  '📰 ข่าวเด่นวันนี้',
];

export default function IrisTvVideoModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('tv'); // 'tv' | 'search'
  const [activeVideo, setActiveVideo] = useState(null); // { videoId, title, channel, isLive }
  const [loadingChannelId, setLoadingChannelId] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setActiveVideo(null);
      setErrorMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleWatchTvChannel = async (ch) => {
    setLoadingChannelId(ch.id);
    setErrorMsg('');
    try {
      const res = await fetch(`${SEARCH_API_URL}?q=${encodeURIComponent(ch.query)}&live=1`);
      const data = await res.json().catch(() => ({}));
      const liveItem = Array.isArray(data?.items) && data.items.length > 0 ? data.items[0] : null;
      if (liveItem?.videoId) {
        setActiveVideo({
          videoId: liveItem.videoId,
          title: liveItem.title || ch.name,
          channel: ch.name,
          isLive: true,
        });
      } else {
        // Fallback: regular search without live filter
        const res2 = await fetch(`${SEARCH_API_URL}?q=${encodeURIComponent(ch.query)}`);
        const data2 = await res2.json().catch(() => ({}));
        const first = Array.isArray(data2?.items) ? data2.items[0] : null;
        if (first?.videoId) {
          setActiveVideo({
            videoId: first.videoId,
            title: first.title || ch.name,
            channel: ch.name,
            isLive: first.isLive,
          });
        } else {
          setErrorMsg(`ขณะนี้ช่อง ${ch.name} ยังไม่ได้เปิดไลฟ์สด ลองเลือกช่องอื่นดูนะคะ`);
        }
      }
    } catch {
      setErrorMsg('ไม่สามารถเชื่อมต่อช่องทีวีได้ชั่วคราว ลองใหม่อีกครั้งนะคะ');
    } finally {
      setLoadingChannelId('');
    }
  };

  const handleSearchClips = async (e, overrideQuery = null) => {
    if (e?.preventDefault) e.preventDefault();
    const q = String(overrideQuery !== null ? overrideQuery : searchInput).trim();
    if (!q) return;
    if (overrideQuery !== null) setSearchInput(q);
    setActiveTab('search');
    setSearching(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${SEARCH_API_URL}?q=${encodeURIComponent(q)}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && Array.isArray(data.items)) {
        setSearchResults(data.items);
        if (data.items.length === 0) setErrorMsg('ไม่พบคลิปที่ตรงกับคำค้นหานี้');
      } else {
        setErrorMsg(data.error || 'ค้นหาคลิปไม่สำเร็จ');
      }
    } catch {
      setErrorMsg('ไม่สามารถเชื่อมต่อระบบค้นหาคลิปได้ชั่วคราว');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-900/45 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[94vh] bg-gradient-to-b from-[#fff9fc] via-[#f5f3ff] to-[#eefaf7] text-slate-800 rounded-t-[32px] sm:rounded-[32px] border border-purple-200/80 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-purple-100 bg-white/85 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 text-white flex items-center justify-center shadow-md shadow-rose-200">
              <Tv size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 leading-tight flex items-center gap-1.5">
                IRIS TV &amp; ค้นหาคลิป
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-black">
                  HD LIVE
                </span>
              </h2>
              <p className="text-[11px] text-slate-500">
                ดูทีวีสดช่องไทย &amp; ค้นหาคลิปวิดีโอ YouTube ในแอปได้เลย
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sticky Video Player when playing */}
        {activeVideo && (
          <div className="bg-slate-950 shrink-0">
            <div className="w-full aspect-video relative">
              <iframe
                key={activeVideo.videoId}
                src={`https://iris-clinic-app.web.app/yt-player.html?v=${encodeURIComponent(activeVideo.videoId)}`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="px-4 py-2 bg-slate-900 text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-black truncate flex items-center gap-1.5">
                  {activeVideo.isLive && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black shrink-0">
                      LIVE
                    </span>
                  )}
                  <span className="truncate">{activeVideo.title}</span>
                </div>
                <div className="text-[10px] text-slate-300 truncate">{activeVideo.channel}</div>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${activeVideo.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10.5px] font-bold text-amber-300 flex items-center gap-1 shrink-0"
              >
                YouTube <ExternalLink size={11} />
              </a>
            </div>
          </div>
        )}

        {/* Mode Switcher */}
        <div className="px-4 pt-3 pb-2 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-purple-100 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('tv')}
              className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                activeTab === 'tv'
                  ? 'bg-gradient-to-r from-rose-500 to-purple-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-purple-50'
              }`}
            >
              <Tv size={14} /> ทีวีสดไทย ({THAI_TV_CHANNELS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('search')}
              className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                activeTab === 'search'
                  ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-purple-50'
              }`}
            >
              <Film size={14} /> ค้นหาคลิปวิดีโอ
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 text-center">
              {errorMsg}
            </div>
          )}

          {/* TAB 1: THAI DIGITAL TV LIVE */}
          {activeTab === 'tv' && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold text-slate-500 px-1 flex items-center gap-1.5">
                <Radio size={13} className="text-rose-500" />
                แตะเลือกช่องทีวีเพื่อเปิดรับชมไลฟ์สดทางการจาก YouTube ทันที
              </div>
              <div className="grid grid-cols-1 gap-2">
                {THAI_TV_CHANNELS.map((ch) => {
                  const isBusy = loadingChannelId === ch.id;
                  const isCurrent = activeVideo?.channel === ch.name;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={Boolean(loadingChannelId)}
                      onClick={() => handleWatchTvChannel(ch)}
                      className={`w-full text-left rounded-2xl p-3 border flex items-center gap-3 transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-rose-50 border-rose-300 shadow-sm'
                          : 'bg-white/95 hover:bg-white border-purple-100/80'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-white border border-purple-100 p-1.5 flex items-center justify-center shrink-0 shadow-2xs relative">
                        <img
                          src={ch.logo}
                          alt={ch.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain rounded-lg"
                        />
                        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-md bg-slate-900 text-white text-[9px] font-black">
                          {ch.ch}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-black text-slate-900 truncate">{ch.name}</div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">{ch.desc}</div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                        {isBusy ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Play size={14} className="fill-current ml-0.5" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: VIDEO SEARCH */}
          {activeTab === 'search' && (
            <div className="space-y-3">
              <form onSubmit={handleSearchClips} className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="พิมพ์ชื่อคลิป เพลง ธรรมะ หรือข่าวที่อยากดู..."
                    className="w-full bg-white border border-purple-200 focus:border-purple-400 rounded-2xl pl-9 pr-3 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 shadow-2xs focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching || !searchInput.trim()}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-black text-xs shadow-sm disabled:opacity-40 cursor-pointer shrink-0"
                >
                  {searching ? <Loader2 size={15} className="animate-spin" /> : 'ค้นหา'}
                </button>
              </form>

              {/* Quick Tags */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CLIP_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSearchClips(null, tag.replace(/^[^\s]+\s/, ''))}
                    className="px-3 py-1 rounded-full bg-white hover:bg-purple-50 border border-purple-100 text-[10.5px] font-bold text-purple-700 cursor-pointer shadow-2xs"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Search Results */}
              {searching ? (
                <div className="py-10 text-center space-y-2 text-purple-600">
                  <Loader2 size={24} className="animate-spin mx-auto" />
                  <div className="text-xs font-bold">กำลังค้นหาคลิปวิดีโอ...</div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-8 text-center space-y-1.5 text-slate-400">
                  <Sparkles size={24} className="mx-auto text-purple-300" />
                  <div className="text-xs font-bold">พิมพ์คำค้นหา หรือแตะหมวดยอดฮิตด้านบนเพื่อเริ่มดูคลิปได้เลยค่ะ</div>
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((item) => {
                    const isCurrent = activeVideo?.videoId === item.videoId;
                    return (
                      <button
                        key={item.videoId}
                        type="button"
                        onClick={() => setActiveVideo(item)}
                        className={`w-full text-left rounded-2xl p-2.5 border flex items-start gap-3 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-purple-50 border-purple-300 shadow-sm'
                            : 'bg-white/95 hover:bg-white border-purple-100/80'
                        }`}
                      >
                        <div className="w-28 aspect-video rounded-xl overflow-hidden bg-slate-900 relative shrink-0">
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          {item.duration && (
                            <span
                              className={`absolute bottom-1 right-1 px-1.5 py-0.2 rounded text-[9px] font-black text-white ${
                                item.isLive ? 'bg-rose-600' : 'bg-black/75'
                              }`}
                            >
                              {item.duration}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-black text-slate-900 line-clamp-2 leading-snug">
                            {item.title}
                          </div>
                          <div className="text-[10.5px] text-slate-500 truncate mt-1">
                            {item.channel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

