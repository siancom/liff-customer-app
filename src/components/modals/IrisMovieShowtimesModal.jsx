import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Film,
  MapPin,
  Clock,
  RefreshCw,
  ExternalLink,
  Search,
  Loader2,
  Ticket,
  Sparkles,
} from 'lucide-react';

const MOVIE_SHOWTIMES_URL =
  'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisMovieShowtimes';

export const IRIS_CINEMA_BRANCHES = [
  { slug: 'major-central-samui', label: '🏝️ เซ็นทรัล สมุย', region: 'สมุย', mapsUrl: 'https://maps.google.com/?q=Major+Cineplex+Central+Samui' },
  { slug: 'major-samui', label: '🏝️ โลตัส สมุย', region: 'สมุย', mapsUrl: 'https://maps.google.com/?q=Major+Cineplex+Lotus+Samui' },
  { slug: 'sahathai-suratthani', label: '🌴 สหไทย สุราษฎร์ฯ', region: 'ภาคใต้', mapsUrl: 'https://maps.google.com/?q=Major+Cineplex+Sahathai+Surat+Thani' },
  { slug: 'lotus-suratthani', label: '🌴 โลตัส สุราษฎร์ฯ', region: 'ภาคใต้', mapsUrl: 'https://maps.google.com/?q=Major+Cineplex+Lotus+Surat+Thani' },
  { slug: 'major-bigc-phuket', label: '🌴 บิ๊กซี ภูเก็ต', region: 'ภาคใต้', mapsUrl: 'https://maps.google.com/?q=Major+Cineplex+Big+C+Phuket' },
  { slug: 'hatyai-cineplex-centralfestival-hatyai', label: '🌴 เซ็นทรัล หาดใหญ่', region: 'ภาคใต้', mapsUrl: 'https://maps.google.com/?q=Hatyai+Cineplex+Central+Hatyai' },
  { slug: 'paragon-cineplex', label: '🏙️ พารากอน กทม.', region: 'กรุงเทพฯ', mapsUrl: 'https://maps.google.com/?q=Paragon+Cineplex' },
  { slug: 'major-central-festival-chiangmai', label: '🏔️ เซ็นทรัล เชียงใหม่', region: 'ภาคเหนือ', mapsUrl: 'https://maps.google.com/?q=Major+Cineplex+Central+Chiangmai' },
  { slug: 'egv-korat', label: '🌾 อีจีวี โคราช', region: 'ภาคอีสาน', mapsUrl: 'https://maps.google.com/?q=EGV+Korat' },
];

function isShowtimeUpcoming(hhmm) {
  const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return true;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const showMin = Number(m[1]) * 60 + Number(m[2]);
  return showMin >= nowMin - 10;
}

export default function IrisMovieShowtimesModal({ isOpen, onClose }) {
  const [selectedSlug, setSelectedSlug] = useState('major-central-samui');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');

  const activeBranch = useMemo(
    () => IRIS_CINEMA_BRANCHES.find((b) => b.slug === selectedSlug) || IRIS_CINEMA_BRANCHES[0],
    [selectedSlug]
  );

  const loadShowtimes = async (slug = selectedSlug) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${MOVIE_SHOWTIMES_URL}?cinema=${encodeURIComponent(slug)}`);
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && Array.isArray(json.movies)) {
        setMovies(json.movies);
        setUpdatedAt(json.updatedAt || '');
      } else {
        setMovies([]);
        setErrorMsg('ยังดึงรอบหนังสาขานี้ไม่ได้ชั่วคราว แตะปุ่มเปิดเว็บเมเจอร์ด้านล่างได้เลยค่ะ');
      }
    } catch {
      setMovies([]);
      setErrorMsg('เชื่อมต่อข้อมูลรอบหนังไม่สำเร็จชั่วคราว กรุณาลองใหม่อีกครั้งค่ะ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    loadShowtimes(selectedSlug);
  }, [isOpen, selectedSlug]);

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter((m) =>
      `${m.name || ''} ${m.alternateName || ''}`.toLowerCase().includes(q)
    );
  }, [movies, searchQuery]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] bg-slate-950/70 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[93vh] bg-gradient-to-b from-[#130f26] via-[#1b1436] to-[#0f172a] text-white rounded-t-[32px] sm:rounded-[32px] border border-amber-300/30 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-black/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Film size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-amber-100 leading-tight flex items-center gap-1.5">
                เช็ครอบหนังวันนี้
                <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/40 font-black">
                  LIVE
                </span>
              </h2>
              <p className="text-[11px] text-indigo-200/85">
                เมเจอร์ สมุย &amp; สาขาชั้นนำทั่วไทย • อัปเดตรอบฉายเรียลไทม์
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Branch Selector + Search */}
        <div className="px-4 pt-3 pb-2 space-y-2.5 shrink-0 border-b border-white/10 bg-black/15">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {IRIS_CINEMA_BRANCHES.map((branch) => {
              const active = branch.slug === selectedSlug;
              return (
                <button
                  key={branch.slug}
                  type="button"
                  onClick={() => setSelectedSlug(branch.slug)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-black whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-sm'
                      : 'bg-white/10 border border-white/15 text-indigo-100 hover:bg-white/15'
                  }`}
                >
                  {branch.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อหนัง (ไทย / อังกฤษ)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-indigo-200/60 focus:outline-none focus:border-amber-300/60"
              />
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => loadShowtimes(selectedSlug)}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 flex items-center justify-center shrink-0 cursor-pointer"
              title="รีเฟรชรอบหนัง"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
            <a
              href={activeBranch.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sky-200 text-[10.5px] font-bold flex items-center gap-1 shrink-0"
              title="นำทางไปโรงหนัง"
            >
              <MapPin size={12} /> แผนที่
            </a>
          </div>
        </div>

        {/* Movie List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 pb-[max(28px,env(safe-area-inset-bottom))]">
          {loading ? (
            <div className="py-12 text-center space-y-2 text-amber-200">
              <Loader2 size={28} className="animate-spin mx-auto" />
              <div className="text-xs font-bold">กำลังโหลดรอบหนัง {activeBranch.label}...</div>
            </div>
          ) : errorMsg ? (
            <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-4 text-center space-y-2.5">
              <div className="text-xs font-bold text-rose-200">{errorMsg}</div>
              <a
                href={`https://www.majorcineplex.com/cinema/${selectedSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black"
              >
                <Ticket size={14} /> เปิดหน้าโรงหนังเมเจอร์โดยตรง <ExternalLink size={12} />
              </a>
            </div>
          ) : filteredMovies.length === 0 ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center space-y-2">
              <div className="text-xs font-bold text-indigo-200">
                {searchQuery ? 'ไม่พบชื่อหนังที่ค้นหา' : 'ยังไม่พบรอบฉายวันนี้สำหรับสาขานี้'}
              </div>
              <a
                href={`https://www.majorcineplex.com/cinema/${selectedSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-black text-amber-300 underline"
              >
                เช็กตารางเต็มบนเว็บ Major Cineplex <ExternalLink size={12} />
              </a>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-[10.5px] text-indigo-200/80 px-1">
                <span className="font-bold flex items-center gap-1">
                  <Sparkles size={12} className="text-amber-300" /> กำลังฉายวันนี้ {filteredMovies.length} เรื่อง
                </span>
                {updatedAt && <span>แตะเวลารอบเพื่อจองตั๋วทันที</span>}
              </div>

              {filteredMovies.map((movie, idx) => (
                <div
                  key={movie.url || movie.name || idx}
                  className="rounded-2xl bg-white/[0.07] border border-white/12 p-3 flex gap-3 shadow-sm"
                >
                  <div className="w-20 h-28 rounded-xl overflow-hidden bg-slate-900 border border-white/15 shrink-0">
                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={movie.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-black text-white leading-snug line-clamp-2">
                        {movie.name}
                      </div>
                      {movie.alternateName && movie.alternateName !== movie.name && (
                        <div className="text-[10px] text-indigo-200/75 truncate mt-0.5">
                          {movie.alternateName}
                        </div>
                      )}
                    </div>

                    <div className="mt-2">
                      <div className="text-[9.5px] font-bold text-amber-200/90 flex items-center gap-1 mb-1.5">
                        <Clock size={10} /> รอบฉายวันนี้ ({movie.showtimes.length} รอบ)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {movie.showtimes.map((st, sIdx) => {
                          const upcoming = isShowtimeUpcoming(st.time);
                          return (
                            <a
                              key={`${st.time}-${sIdx}`}
                              href={st.bookingUrl || movie.bookingUrl || `https://www.majorcineplex.com/cinema/${selectedSlug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all ${
                                upcoming
                                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 hover:brightness-110 shadow-xs'
                                  : 'bg-white/10 text-slate-400 line-through'
                              }`}
                              title={upcoming ? 'แตะเพื่อเลือกที่นั่งบน Major Cineplex' : 'รอบฉายนี้ผ่านไปแล้ว'}
                            >
                              {st.time}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Quick Official Cinema Links */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <a
              href={`https://www.majorcineplex.com/cinema/${selectedSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/35 px-3 py-2.5 text-center text-[11px] font-black text-amber-200 flex items-center justify-center gap-1"
            >
              <Ticket size={13} /> Major Cineplex <ExternalLink size={11} />
            </a>
            <a
              href="https://www.sfcinemacity.com/showtime/cinema"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-sky-400/15 hover:bg-sky-400/25 border border-sky-300/35 px-3 py-2.5 text-center text-[11px] font-black text-sky-200 flex items-center justify-center gap-1"
            >
              <Film size={13} /> SF Cinema <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
