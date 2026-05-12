'use client';

import { motion } from 'framer-motion';
import { useEconomy } from '@/lib/economy';

export default function PillarChart() {
  const { pillarProgress } = useEconomy();
  
  const pillars = Object.entries(pillarProgress);
  const maxScore = 100; // Normalized for percentage

  return (
    <div className="w-full space-y-8">
      {pillars.map(([name, data], i) => {
        // Calculate comprehension percentage based on missions completed and avg score
        // For MVP, we'll use a mix of XP and avg score relative to a benchmark
        const progress = data.missionsCompleted > 0 ? (data.avgScore / 300) * 100 : 0;
        
        return (
          <div key={name} className="space-y-3">
            <div className="flex justify-between items-end">
              <div className="flex flex-col">
                <span className="text-[10px] font-orbitron text-gray-500 uppercase tracking-widest font-bold">Pillar 0{i + 1}</span>
                <span className="font-orbitron text-sm font-black text-white uppercase tracking-tight">{name}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-orbitron text-[#00f5ff] font-bold">{Math.round(progress)}% MASTERY</span>
              </div>
            </div>
            
            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: i * 0.1 }}
                className={`h-full bg-gradient-to-r ${
                  progress > 80 ? 'from-[#00ff88] to-[#00f5ff]' : 
                  progress > 40 ? 'from-[#b44fff] to-[#00f5ff]' : 
                  'from-[#ff2d78] to-[#b44fff]'
                } shadow-[0_0_20px_rgba(0,245,255,0.2)]`}
              />
              
              {/* Markers */}
              <div className="absolute inset-0 flex justify-between px-2 pointer-events-none opacity-20">
                {[20, 40, 60, 80].map(m => (
                  <div key={m} className="h-full w-px bg-white" />
                ))}
              </div>
            </div>
            
            <div className="flex justify-between text-[9px] font-orbitron text-gray-700 uppercase tracking-[0.2em] font-bold">
               <span>Inception</span>
               <span>{data.missionsCompleted} Missions Synced</span>
               <span>Expert</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
