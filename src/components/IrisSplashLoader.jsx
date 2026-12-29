import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * ✨ Luxury Animated Splash Screen — IRIS Queen Nature Koh Samui
 * Royal Navy + Champagne Gold orbital halo, breathing emblem & golden shimmer sweep
 */
export default function IrisSplashLoader({ onFinish }) {
  const [phase, setPhase] = useState('enter'); // 'enter' | 'exit' | 'done'

  useEffect(() => {
    const exitTimer = setTimeout(() => setPhase('exit'), 1450);
    const doneTimer = setTimeout(() => {
      setPhase('done');
      if (typeof onFinish === 'function') onFinish();
    }, 1950);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  if (phase === 'done' || typeof document === 'undefined') return null;

  const dismissNow = () => {
    setPhase('exit');
    setTimeout(() => {
      setPhase('done');
      if (typeof onFinish === 'function') onFinish();
    }, 280);
  };

  return createPortal(
    <div
      onClick={dismissNow}
      className={`fixed inset-0 z-[500] flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-500 ${
        phase === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 38%, #162952 0%, #0B1530 55%, #050B1A 100%)',
      }}
    >
      <style>{`
        @keyframes irisOrbitSlow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes irisOrbitReverse {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes irisEmblemFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.03); }
        }
        @keyframes irisShimmerSweep {
          0% { transform: translateX(-140%) skewX(-24deg); opacity: 0; }
          30% { opacity: 0.85; }
          100% { transform: translateX(220%) skewX(-24deg); opacity: 0; }
        }
        @keyframes irisDustFloat {
          0% { transform: translateY(0px) scale(0.7); opacity: 0; }
          40% { opacity: 0.9; }
          100% { transform: translateY(-48px) scale(1.1); opacity: 0; }
        }
        @keyframes irisProgressFill {
          0% { width: 8%; }
          60% { width: 78%; }
          100% { width: 100%; }
        }
      `}</style>

      {/* Ambient Champagne Gold Glow */}
      <div
        className="absolute w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(212,175,55,0.55) 0%, rgba(212,175,55,0) 70%)',
        }}
      />

      {/* Subtle Floating Golden Stardust */}
      {[
        { left: '20%', top: '34%', delay: '0s', size: 4 },
        { left: '78%', top: '30%', delay: '0.35s', size: 5 },
        { left: '30%', top: '64%', delay: '0.6s', size: 3 },
        { left: '72%', top: '62%', delay: '0.2s', size: 4 },
        { left: '52%', top: '22%', delay: '0.5s', size: 3 },
      ].map((dot, idx) => (
        <span
          key={idx}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: dot.left,
            top: dot.top,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            background: '#F7E3A0',
            boxShadow: '0 0 10px rgba(247,227,160,0.9)',
            animation: `irisDustFloat 1.8s ease-out ${dot.delay} infinite`,
          }}
        />
      ))}

      {/* Animated IRIS Queen Nature Emblem */}
      <div className="relative flex items-center justify-center w-44 h-44 mb-7">
        {/* Outer Champagne Gold Dashed Orbit */}
        <div
          className="absolute inset-0 rounded-full border border-amber-300/35"
          style={{
            borderStyle: 'dashed',
            animation: 'irisOrbitSlow 14s linear infinite',
          }}
        />

        {/* Inner Luminous Gold Ring with Highlight Dot */}
        <div
          className="absolute inset-3 rounded-full border-[1.5px] border-amber-300/55"
          style={{
            boxShadow: '0 0 28px rgba(212,175,55,0.28), inset 0 0 22px rgba(212,175,55,0.18)',
            animation: 'irisOrbitReverse 9s linear infinite',
          }}
        >
          <span
            className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full"
            style={{
              background: 'radial-gradient(circle, #FFF7D6 0%, #D4AF37 70%)',
              boxShadow: '0 0 12px #F7E3A0',
            }}
          />
        </div>

        {/* Center Crest Container */}
        <div
          className="relative w-28 h-28 rounded-[28px] overflow-hidden border-2 border-amber-300/80 shadow-[0_14px_45px_rgba(0,0,0,0.65)] bg-[#0A142D]"
          style={{ animation: 'irisEmblemFloat 2.4s ease-in-out infinite' }}
        >
          <img
            src="/pwa-512.png"
            alt="IRIS Queen Nature"
            className="w-full h-full object-cover"
          />
          {/* Gold Shimmer Sweep */}
          <div
            className="absolute inset-y-0 w-12 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,244,199,0.65) 50%, transparent 100%)',
              animation: 'irisShimmerSweep 1.6s ease-in-out 0.15s infinite',
            }}
          />
        </div>
      </div>

      {/* Luxury Brand Typography */}
      <div className="text-center px-6 space-y-1.5 z-10">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-amber-400/10 border border-amber-300/35 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
          <span className="text-[10px] font-bold tracking-[0.26em] text-amber-200 uppercase">
            OFFICIAL VIP APP
          </span>
        </div>
        <h1
          className="text-2xl sm:text-3xl font-black tracking-[0.14em]"
          style={{
            background: 'linear-gradient(90deg, #F8E6A0 0%, #D4AF37 45%, #FFF4CC 75%, #C9A227 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          IRIS QUEEN NATURE
        </h1>
        <p className="text-xs font-semibold tracking-[0.18em] text-slate-300/90 uppercase">
          ศูนย์ความงามไอริส เกาะสมุย
        </p>

        {/* Gold Progress Shimmer Bar */}
        <div className="pt-5 flex flex-col items-center gap-2">
          <div className="w-44 h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #C9A227 0%, #FFF2B8 55%, #D4AF37 100%)',
                animation: 'irisProgressFill 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              }}
            />
          </div>
          <span className="text-[10px] text-amber-200/70 tracking-wider font-medium">
            กำลังเตรียมประสบการณ์ความงามระดับพรีเมียม...
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
