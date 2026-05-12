'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Character } from '@/lib/characters';
import { MissionConfig } from '@/lib/missions';
import { Play, Info, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

interface BriefingModalProps {
  isOpen: boolean;
  mentor: Character;
  mission: MissionConfig;
  onStart: () => void;
}

export default function BriefingModal({ isOpen, mentor, mission, onStart }: BriefingModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          className="relative w-full max-w-4xl bg-[#0a0b10] border border-white/10 rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)]"
        >
          {/* Accent Bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#b44fff] to-transparent" />

          <div className="flex flex-col md:flex-row">
            {/* Mentor Sidebar */}
            <div className="w-full md:w-1/3 bg-white/[0.02] p-8 flex flex-col items-center text-center border-b md:border-b-0 md:border-r border-white/5">
              <div className="w-32 h-32 md:w-48 md:h-48 rounded-3xl bg-gradient-to-br from-gray-800 to-black mb-6 border border-white/10 overflow-hidden relative group">
                {/* Real Character Image */}
                <Image 
                  src={mentor.avatar} 
                  alt={mentor.name} 
                  fill 
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
              <h3 className="font-orbitron text-2xl font-black text-white mb-1 uppercase tracking-tighter">{mentor.name}</h3>
              <p className="text-[#00f5ff] text-[10px] font-orbitron font-bold uppercase tracking-[0.3em] mb-4">{mentor.role}</p>
              <div className="w-full h-px bg-white/5 mb-4" />
              <p className="text-xs text-gray-500 italic">"{mentor.greeting}"</p>
            </div>

            {/* Mission Details */}
            <div className="flex-1 p-8 md:p-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="px-3 py-1 rounded-md bg-[#b44fff10] border border-[#b44fff30] text-[#b44fff] text-[10px] font-orbitron font-bold uppercase tracking-widest">
                  MISSION BRIEFING
                </div>
                <div className="h-px flex-1 bg-white/5" />
              </div>

              <h2 className="font-orbitron text-3xl md:text-5xl font-black text-white mb-4 tracking-tight uppercase">
                {mission.title}
              </h2>
              <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                {mission.description}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                   <p className="text-[10px] font-orbitron text-gray-600 uppercase tracking-widest mb-1">REWARD</p>
                   <p className="text-xl font-orbitron text-white font-bold">{mission.xpReward} <span className="text-xs text-[#b44fff]">XP</span></p>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                   <p className="text-[10px] font-orbitron text-gray-600 uppercase tracking-widest mb-1">LIMIT</p>
                   <p className="text-xl font-orbitron text-white font-bold">{mission.timeLimit} <span className="text-xs text-[#00f5ff]">SEC</span></p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={onStart}
                  className="btn-cyber flex-1 px-8 py-5 rounded-2xl flex items-center justify-center gap-3 group"
                >
                  <Play size={20} className="group-hover:translate-x-1 transition-transform" />
                  START MISSION
                </button>
                <button
                  onClick={() => window.history.back()}
                  className="px-8 py-5 rounded-2xl border border-white/10 text-gray-500 hover:text-white hover:bg-white/5 transition-all font-orbitron text-sm uppercase tracking-widest"
                >
                  ABORT
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
