'use client';

import { useEffect, useState } from 'react';
import { GameEvents, EVENTS } from '@/game/EventBridge';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Clock, Heart, Zap } from 'lucide-react';

interface HUDProps {
  missionName: string;
  maxScore: number;
  lives?: number;
}

export default function HUD({ missionName, maxScore, lives = 3 }: HUDProps) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const unsubScore = GameEvents.on(EVENTS.SCORE_UPDATE, (s: number) => setScore(s));
    const unsubTime = GameEvents.on(EVENTS.TIMER_TICK, (t: number) => setTimeLeft(t));

    return () => {
      unsubScore();
      unsubTime();
    };
  }, []);

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Mission Info */}
        <div className="md:col-span-1 glass-card p-8 rounded-[40px] border-white/10 flex flex-col justify-center">
          <p className="text-xs font-orbitron text-gray-500 uppercase tracking-[0.3em] mb-2">TARGET PROTOCOL</p>
          <h4 className="font-orbitron text-sm font-black text-[#b44fff] truncate uppercase tracking-widest">{missionName}</h4>
        </div>

        {/* Score Card */}
        <div className="glass-card p-8 rounded-[40px] border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-5 opacity-5 group-hover:scale-110 transition-transform">
            <Trophy size={60} className="text-[#ffd700]" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <Zap size={16} className="text-[#ffd700]" />
              <p className="text-xs font-orbitron text-gray-500 uppercase tracking-[0.3em]">YIELD</p>
            </div>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-orbitron font-black text-white leading-none">{score}</span>
              <span className="text-xs font-orbitron text-gray-700 font-bold mb-1.5 uppercase">/ {maxScore}</span>
            </div>
          </div>
        </div>

        {/* Timer Card */}
        <div className="glass-card p-8 rounded-[40px] border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-5 opacity-5 group-hover:scale-110 transition-transform">
            <Clock size={60} className="text-[#ff2d78]" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <Clock size={16} className="text-[#ff2d78]" />
              <p className="text-xs font-orbitron text-gray-500 uppercase tracking-[0.3em]">CLOCK</p>
            </div>
            <span className={`text-4xl font-orbitron font-black leading-none ${timeLeft <= 10 ? 'text-[#ff2d78] animate-pulse' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
        </div>

        {/* System Health / Progress */}
        <div className="glass-card p-8 rounded-[40px] border-white/10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-3">
                <Heart size={16} className="text-[#00f5ff]" />
                <p className="text-xs font-orbitron text-gray-500 uppercase tracking-[0.3em]">SYNC</p>
             </div>
             <span className="text-xs font-orbitron text-[#00f5ff] font-black">{Math.round((score / maxScore) * 100)}%</span>
          </div>
          <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
            <motion.div 
              className="h-full bg-gradient-to-r from-[#00f5ff] to-[#b44fff] shadow-[0_0_15px_rgba(0,245,255,0.5)]"
              initial={{ width: 0 }}
              animate={{ width: `${(score / maxScore) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
