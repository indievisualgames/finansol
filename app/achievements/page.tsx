'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Lock, Award, ArrowLeft, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { MISSIONS, BADGE_METADATA } from '@/lib/missions';
import { getCompletedMissions } from '@/lib/rewards';

export default function AchievementsPage() {
  const { publicKey, connected } = useWallet();
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!publicKey) return;
    setCompletedIds(getCompletedMissions(publicKey.toBase58()));
  }, [publicKey]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen px-6 pt-32 pb-24 bg-[var(--bg-main)] transition-colors duration-500">
      <div className="max-w-6xl mx-auto">
        
        {/* Navigation */}
        <div className="flex items-center gap-6 mb-16">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-500 hover:text-[#b44fff] transition-all group"
          >
            <div className="w-10 h-10 rounded-2xl border border-[var(--border-main)] flex items-center justify-center group-hover:border-[#b44fff50] bg-[var(--bg-pill)]">
              <ArrowLeft size={16} />
            </div>
            <span className="font-orbitron text-[10px] font-bold tracking-[0.3em] uppercase">Return to Hub</span>
          </Link>
        </div>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-10 mb-20 border-b border-[var(--border-main)] pb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(255,215,0,0.3)] bg-[rgba(255,215,0,0.05)] mb-6">
              <Sparkles size={12} className="text-[#ffd700]" />
              <span className="font-orbitron text-[10px] font-bold tracking-widest text-[#ffd700] uppercase">Official Credentials</span>
            </div>
            <h1 className="font-orbitron text-5xl md:text-6xl font-black text-[var(--text-main)] mb-6 uppercase tracking-tight">
              YOUR <span className="neon-text-gold">LEGACY</span>
            </h1>
            <p className="text-lg text-gray-400 font-light leading-relaxed italic">
              "Every mission completed is an on-chain proof of your growing expertise. 
              These digital artifacts are permanently tied to your Solana identity."
            </p>
          </div>

          {connected && (
            <div className="flex items-center gap-6 px-10 py-6 rounded-[32px] glass-card border border-[var(--border-main)]">
              <div className="text-center">
                <p className="text-[10px] font-orbitron text-gray-500 uppercase tracking-widest mb-2">Collection</p>
                <div className="flex items-center justify-center gap-3">
                  <span className="text-4xl font-orbitron font-black text-[var(--text-main)] leading-none">{completedIds.length}</span>
                  <span className="text-sm font-orbitron text-[var(--text-muted)] font-bold mb-1">/ {MISSIONS.filter(m => !m.comingSoon).length}</span>
                </div>
              </div>
              <div className="w-px h-12 bg-white/10" />
              <div className="w-12 h-12 rounded-2xl bg-[#ffd700]/10 flex items-center justify-center">
                <Trophy size={24} className="text-[#ffd700]" />
              </div>
            </div>
          )}
        </div>

        {/* Badge Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          <AnimatePresence mode="popLayout">
            {MISSIONS.map((mission, i) => {
              const badge = BADGE_METADATA[mission.badgeId];
              const unlocked = completedIds.includes(mission.id);
              const comingSoon = mission.comingSoon;

              return (
                <motion.div
                  key={mission.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`group relative rounded-[48px] overflow-hidden ${
                    comingSoon ? 'opacity-40 grayscale' : ''
                  }`}
                >
                  <div
                    className={`glass-card h-full p-10 flex flex-col items-center text-center border transition-all duration-500 ${
                      unlocked 
                        ? 'border-[#ffd70030] shadow-[0_40px_80px_rgba(255,215,0,0.1)]' 
                        : 'border-[var(--border-main)] group-hover:border-[var(--border-main)]'
                    }`}
                  >
                    {/* Badge Visual */}
                    <div className="relative w-48 h-48 mb-8">
                      {unlocked && (
                        <div className="absolute inset-0 rounded-full bg-[#ffd700] opacity-20 blur-[60px] animate-pulse" />
                      )}
                      
                      <div className={`relative w-full h-full rounded-full border-2 p-4 transition-all duration-700 ${
                        unlocked 
                          ? 'border-[#ffd700] shadow-[0_0_30px_rgba(255,215,0,0.3)] rotate-0 scale-100' 
                          : 'border-[var(--border-main)] grayscale scale-90 -rotate-12 opacity-30'
                      }`}>
                         <div className="relative w-full h-full rounded-full overflow-hidden">
                           <Image
                             src={badge.image}
                             alt={badge.name}
                             fill
                             className="object-cover"
                           />
                           {unlocked && <div className="absolute inset-0 badge-shimmer" />}
                         </div>
                      </div>

                      {!unlocked && !comingSoon && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-2xl bg-black/60 backdrop-blur-md flex items-center justify-center border border-[var(--border-main)]">
                            <Lock size={20} className="text-gray-500" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="mb-8 flex-1">
                      <h3 className={`font-orbitron text-xl font-black mb-3 tracking-tight ${unlocked ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)]'}`}>
                        {badge.name.toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-500 leading-relaxed max-w-[240px] mx-auto italic">
                        "{badge.description}"
                      </p>
                    </div>

                    {/* Status CTA */}
                    <div className="w-full pt-8 border-t border-[var(--border-main)]">
                      {comingSoon ? (
                        <span className="text-[10px] font-orbitron font-bold text-gray-700 tracking-[0.3em] uppercase">Coming Soon</span>
                      ) : unlocked ? (
                        <div className="flex flex-col gap-4">
                           <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/20 text-[#00ff88]">
                             <ShieldCheck size={12} />
                             <span className="text-[10px] font-orbitron font-bold tracking-widest uppercase">Verified on Devnet</span>
                           </div>
                           <button className="flex items-center justify-center gap-2 text-[10px] font-orbitron text-gray-500 hover:text-white transition-all uppercase tracking-widest">
                             View Certificate <ExternalLink size={10} />
                           </button>
                        </div>
                      ) : (
                        <Link href={`/mission/${mission.id}`} className="block">
                          <button className="w-full py-4 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-main)] text-xs font-orbitron font-bold text-gray-400 hover:bg-white/10 hover:text-white transition-all uppercase tracking-widest">
                            Unlocks in Mission {mission.id}
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {!connected && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-20 p-16 rounded-[48px] glass-card text-center border-dashed border-[var(--border-main)] border-2 bg-transparent"
          >
            <div className="w-20 h-20 rounded-3xl bg-[var(--bg-pill)] flex items-center justify-center mx-auto mb-8">
              <Lock size={40} className="text-gray-700" />
            </div>
            <h3 className="font-orbitron text-xl font-black text-[var(--text-main)] mb-4 uppercase tracking-widest">Terminal Disconnected</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mb-10">You must establish a secure link with your Phantom wallet to synchronize your on-chain credentials.</p>
            <Link href="/" className="btn-cyber px-12 py-4 rounded-2xl text-xs inline-block">Establish Link</Link>
          </motion.div>
        )}

      </div>
    </div>
  );
}
