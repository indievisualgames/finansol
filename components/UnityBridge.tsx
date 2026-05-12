'use client';

import { motion } from 'framer-motion';
import { Rocket, Box, Wifi, ShieldCheck, ExternalLink } from 'lucide-react';
import Image from 'next/image';

export default function UnityBridge() {
  return (
    <div className="glass-card p-8 rounded-[40px] border-white/5 relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-[#00f5ff]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#00f5ff10] border border-[#00f5ff30] flex items-center justify-center">
              <Box className="size-6 text-[#00f5ff]" />
            </div>
            <div>
              <h3 className="font-orbitron text-lg font-black text-white tracking-tight uppercase">UNITY ENGINE</h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
                <span className="text-[10px] font-orbitron text-[#00ff88] uppercase tracking-widest font-black">MVP SYNCED</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
             <ShieldCheck size={12} className="text-gray-500" />
             <span className="text-[9px] font-orbitron text-gray-500 uppercase tracking-widest font-bold">V2.0.4</span>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-8 leading-relaxed">
          The Academy module is successfully integrated with the <b>Finans Core MVP</b>. Cross-platform sync is active.
        </p>

        <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-[10px] font-orbitron text-gray-600 uppercase tracking-widest font-bold">Latency</span>
                <span className="text-xs font-orbitron text-white">12ms</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-[10px] font-orbitron text-gray-600 uppercase tracking-widest font-bold">Subsystem</span>
                <span className="text-xs font-orbitron text-[#00f5ff]">STABLE</span>
            </div>
        </div>

        <button 
          className="w-full py-4 rounded-2xl bg-[#00f5ff] text-black font-orbitron font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:shadow-[0_0_30px_rgba(0,245,255,0.3)] transition-all"
          onClick={() => alert("Launching Finans Core Unity MVP Simulation...")}
        >
          <Rocket size={18} />
          LAUNCH SIMULATION
          <ExternalLink size={14} className="ml-2 opacity-50" />
        </button>
      </div>
    </div>
  );
}
