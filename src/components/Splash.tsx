/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Bus } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete();
          }, 400);
          return 100;
        }
        return prev + 4;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-rim-dark">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBDMpz5ELwV30oNsrSgLsDM81XfpRrydb4knRELcEJS2T0nsn_pwUSNaOGUNFSmIYUYwxPqb_r1Hp29ovLN3uJUKYZiAeahKODr1KewixYUYry8nPtXyv5pw_zWvEoIReHzW2ubX3s1JhyuNPNKLi2OOkcZAYmD35iU0v-4F3RQ6Pjbt5IvgNmEC5MOESjpG3EBabQuy7LwpNaa_ZkaJfAbuxdFMWv-tQlh4YSsEE3Qg8OCHQqiT9WB"
          alt="Luxury transit bus on highway"
          className="w-full h-full object-cover opacity-60 scale-105 animate-[subtle-zoom_15s_ease-out_infinite_alternate]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-rim-green/95 via-rim-dark/80 to-transparent"></div>
      </div>

      {/* Main Content Card */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md">
        {/* Animated Icon Ring */}
        <div className="relative mb-8 group cursor-pointer" onClick={onComplete}>
          <div className="w-24 h-24 md:w-28 md:h-28 bg-rim-green rounded-full flex items-center justify-center shadow-2xl border-4 border-rim-gold ring-1 ring-white/20 transition-all duration-350 hover:scale-105 active:scale-95">
            <Bus className="text-rim-gold w-12 h-12 stroke-[1.5]" />
          </div>
          {/* Subtle spinning accent */}
          <div className="absolute -inset-1 rounded-full border-1 border-white/20 border-t-rim-gold animate-spin"></div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-2 font-sans">
          RIM Transit
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-rim-gold font-medium tracking-wide">
          الرفاهية في كل رحلة
        </p>

        {/* Progress Bar Container */}
        <div className="mt-12 flex flex-col items-center space-y-3 w-48">
          <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-rim-gold rounded-full transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="text-white/60 text-xs tracking-widest font-mono">
            جـارِ الـتـحـمـيـل... {progress}%
          </span>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center z-10">
        <div className="flex items-center space-x-2 space-x-reverse text-white/50 text-sm bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <ShieldCheck className="text-rim-gold w-4 h-4" />
          <span className="font-medium">النقل الوطني الموريتاني الفاخر</span>
        </div>
      </div>

      <style>{`
        @keyframes subtle-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.08); }
        }
      `}</style>
    </div>
  );
}
