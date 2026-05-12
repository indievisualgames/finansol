'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Zap, Crown, User, X } from 'lucide-react';

interface LeaderboardProps {
  currentWallet?: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function LeaderboardModal({ currentWallet, isOpen, onClose }: LeaderboardProps) {
  const [board, setBoard] = useState<any[]>([]);

  const DUMMY_FOUNDERS = [
    { address: '6pEn...Xpdq', xp: 5200, missionsCompleted: 12, isDummy: true, name: 'Finans_Master' },
    { address: '8BvL...mN3q', xp: 4100, missionsCompleted: 10, isDummy: true, name: 'Zoe_Protégé' },
    { address: '3qR2...kL9p', xp: 3200, missionsCompleted: 8, isDummy: true, name: 'Havi_Trader' },
    { address: '9zW1...vX4s', xp: 2800, missionsCompleted: 7, isDummy: true, name: 'Solana_Surfer' },
    { address: '5mN4...jH8k', xp: 1950, missionsCompleted: 5, isDummy: true, name: 'Quest_King' },
    { address: '7kL9...pR2q', xp: 1400, missionsCompleted: 4, isDummy: true, name: 'Chain_Walker' },
  ];

  useEffect(() => {
    if (!isOpen) return;
    
    const loadBoard = () => {
      const raw = localStorage.getItem('sqa_leaderboard');
      let liveData: any[] = [];
      if (raw) {
        const data = JSON.parse(raw);
        liveData = Object.entries(data).map(([addr, stats]: any) => ({
          address: addr,
          ...stats,
          isDummy: false,
        }));
      }

      // Merge and sort
      const merged = [...liveData, ...DUMMY_FOUNDERS]
        .sort((a, b) => b.xp - a.xp)
        .slice(0, 10);
      
      setBoard(merged);
    };

    loadBoard();
    window.addEventListener('storage', loadBoard);
    return () => window.removeEventListener('storage', loadBoard);
  }, [isOpen]);

  const truncate = (addr: string) => `${addr.slice(0, 4)}...${addr.slice(-4)}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-6 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-lg p-10 rounded-[48px] border-white/5 shadow-[0_40px_120px_rgba(0,0,0,0.8)] pointer-events-auto relative overflow-hidden"
            >
              {/* Decorative BG */}
              <div className="absolute top-0 right-0 p-12 opacity-5 text-[#ffd700]">
                <Trophy size={200} />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between mb-10 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#ffd700]/20 flex items-center justify-center border border-[#ffd700]/30 shadow-[0_0_20px_rgba(255,215,0,0.2)]">
                    <Trophy size={28} className="text-[#ffd700]" />
                  </div>
                  <div>
                    <h2 className="font-orbitron text-2xl font-black text-white tracking-widest uppercase leading-none">GLOBAL RANK</h2>
                    <p className="text-[10px] font-orbitron text-gray-500 uppercase tracking-[0.4em] mt-1">Season 01 · Hall of Fame</p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Board */}
              <div className="space-y-4 relative z-10">
                {board.length > 0 ? (
                  board.map((entry, i) => {
                    const isUser = entry.address === currentWallet;
                    return (
                      <motion.div
                        key={entry.address}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`flex items-center justify-between p-5 rounded-3xl transition-all ${
                          isUser 
                            ? 'bg-[#b44fff]/20 border border-[#b44fff]/30' 
                            : 'bg-white/5 border border-white/5 hover:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-5">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-orbitron font-black ${
                            i === 0 ? 'bg-[#ffd700] text-black shadow-[0_0_15px_rgba(255,215,0,0.4)]' : 
                            i === 1 ? 'bg-gray-300 text-black' :
                            i === 2 ? 'bg-[#cd7f32] text-black' : 'bg-white/5 text-gray-500'
                          }`}>
                            {i === 0 ? <Crown size={14} /> : i + 1}
                          </div>
                          <div>
                            <p className={`text-sm font-mono font-bold ${isUser ? 'text-[#b44fff]' : 'text-white'}`}>
                              {entry.name || truncate(entry.address)}
                              {isUser && <span className="ml-2 text-[10px] font-orbitron text-[#b44fff]/60">(YOU)</span>}
                            </p>
                            <p className="text-[10px] font-orbitron text-gray-600 uppercase tracking-widest mt-0.5">{entry.missionsCompleted} Missions Verified</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <Zap size={14} className="text-[#ffd700]" />
                            <span className="text-lg font-orbitron font-black text-white leading-none">{entry.xp}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="py-16 text-center">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
                      <User size={32} className="text-gray-700" />
                    </div>
                    <p className="font-orbitron text-xs text-gray-600 uppercase tracking-[0.3em]">No data synchronised</p>
                  </div>
                )}
              </div>

              {/* Footer Info */}
              <div className="mt-10 pt-8 border-t border-white/5 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00ff88]/5 border border-[#00ff88]/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                  <span className="text-[10px] font-orbitron text-[#00ff88] font-bold tracking-widest uppercase">Live Mainnet Feed</span>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
