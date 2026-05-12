'use client';

import { useEffect, useState, useRef } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import MissionCard from '@/components/MissionCard';
import Leaderboard from '@/components/Leaderboard';
import AuthModal from '@/components/AuthModal';
import MentorSelect from '@/components/MentorSelect';
import SavingsVault from '@/components/SavingsVault';
import { MISSIONS } from '@/lib/missions';
import { CHARACTERS, Character } from '@/lib/characters';
import { getCompletedMissions } from '@/lib/rewards';
import { useEconomy } from '@/lib/economy';
import { TRANSLATIONS, Language } from '@/lib/translations';
import Settings from '@/components/Settings';
import Image from 'next/image';
import Link from 'next/link';
import { Zap, Shield, Trophy, ChevronDown, Rocket, Target, Cpu, User, Eye, Wallet, Globe, Sparkles } from 'lucide-react';

export default function HomePage() {
  const { publicKey, connected } = useWallet();
  const { finquoin, xp: totalXp, pillarProgress } = useEconomy();
  const [completedMissions, setCompletedMissions] = useState<number[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Character | null>(null);
  const [isMentorModalOpen, setIsMentorModalOpen] = useState(false);
  const [isDyslexic, setIsDyslexic] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const missionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    
    // Check for saved mentor
    const savedMentorId = localStorage.getItem('finans_mentor_id');
    if (savedMentorId) {
      const mentor = CHARACTERS.find(c => c.id === savedMentorId);
      if (mentor) setSelectedMentor(mentor);
    } else {
      // Small delay for better UX
      setTimeout(() => setIsMentorModalOpen(true), 1500);
    }

    // Check accessibility settings
    const dyslexicMode = localStorage.getItem('dyslexic_mode') === 'true';
    setIsDyslexic(dyslexicMode);
    if (dyslexicMode) document.body.classList.add('dyslexic');

    // Check language
    const savedLang = localStorage.getItem('finans_language') as Language;
    if (savedLang) setLanguage(savedLang);

    // Sync from other tabs/components
    const handleStorage = () => {
      const lang = localStorage.getItem('finans_language') as Language;
      if (lang) setLanguage(lang);
      
      const dys = localStorage.getItem('dyslexic_mode') === 'true';
      setIsDyslexic(dys);
      if (dys) document.body.classList.add('dyslexic');
      else document.body.classList.remove('dyslexic');
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('finans_language', lang);
  };

  const toggleDyslexia = () => {
    const newState = !isDyslexic;
    setIsDyslexic(newState);
    localStorage.setItem('dyslexic_mode', String(newState));
    if (newState) {
      document.body.classList.add('dyslexic');
    } else {
      document.body.classList.remove('dyslexic');
    }
  };

  const handleMentorSelect = (mentor: Character) => {
    setSelectedMentor(mentor);
    localStorage.setItem('finans_mentor_id', mentor.id);
    setIsMentorModalOpen(false);
  };

  const t = TRANSLATIONS[language];

  // Calculate World State Health (0-100)
  const totalMissions = 5; // We have 5 missions now
  const completedCount = Object.values(pillarProgress).reduce((acc, p) => acc + p.missionsCompleted, 0);
  const worldHealth = Math.min((completedCount / totalMissions) * 100, 100);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] transition-colors duration-500">
      {/* ── HERO SECTION ──────────────────────────────── */}
      <section className="relative flex flex-col items-center justify-center min-h-[95vh] px-6 text-center overflow-hidden pt-48 lg:pt-64 pb-20 lg:pb-32">
        {mounted && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* Background Effects */}
            <div className="absolute top-[-10%] left-[-5%] w-[80%] lg:w-[60%] h-[60%] rounded-full bg-[#b44fff] opacity-[0.1] blur-[100px] lg:blur-[150px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-5%] w-[80%] lg:w-[50%] h-[50%] rounded-full bg-[#00f5ff] opacity-[0.1] blur-[100px] lg:blur-[150px]" />
            
            {/* Twinkling Stars */}
            {Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: Math.random() * 2 + 1 + 'px',
                  height: Math.random() * 2 + 1 + 'px',
                  left: Math.random() * 100 + '%',
                  top: Math.random() * 100 + '%',
                  opacity: Math.random() * 0.4 + 0.1,
                  animation: `starTwinkle ${4 + Math.random() * 6}s ease-in-out infinite ${Math.random() * 5}s`,
                }}
              />
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative z-10 w-full max-w-[1800px] mx-auto"
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.15 }
              }
            }}
            className="mb-8 lg:mb-12"
          >
            <motion.h1 
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0 }
              }}
              className="font-orbitron font-black leading-[0.9] text-5xl md:text-8xl lg:text-[14rem] tracking-tighter"
            >
              <span className="block text-[var(--text-main)] mb-2 lg:mb-6">{t.hero_title}</span>
              <span className="neon-text-purple">{t.hero_forge.split(' ')[0]}</span>{' '}
              <span className="neon-text-cyan">{t.hero_forge.split(' ')[1]}</span>
            </motion.h1>
          </motion.div>

          {/* World Health Indicator */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex flex-col items-center gap-4 mb-12"
          >
              <div className="flex items-center gap-3">
                <Sparkles size={16} className="text-[#f59e0b]" />
                <span className="text-[10px] font-orbitron text-[var(--text-muted)] tracking-[0.4em] uppercase font-black">Golden Economy Health</span>
              </div>
              <div className="w-64 h-2 bg-[var(--bg-pill)] rounded-full overflow-hidden border border-[var(--border-main)] p-[1px]">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${worldHealth}%` }}
                  className="h-full bg-gradient-to-r from-[#f59e0b] to-[#ffaa00] shadow-[0_0_15px_rgba(245,158,11,0.3)] rounded-full"
                />
              </div>
              <span className="text-[10px] font-orbitron text-[#f59e0b] font-black uppercase tracking-widest">{Math.round(worldHealth)}% STABILIZED</span>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="text-lg md:text-2xl lg:text-3xl text-gray-400 mb-12 lg:mb-20 max-w-5xl mx-auto font-light leading-relaxed px-4"
          >
            {t.hero_subtitle}
          </motion.p>

          <div className="flex flex-col items-center justify-center gap-12 lg:gap-20 mb-20 lg:mb-32">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => missionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-cyber px-8 lg:px-16 py-4 lg:py-6 rounded-xl lg:rounded-[24px] text-lg lg:text-xl shadow-[0_10px_20px_rgba(180,79,255,0.2)] flex items-center gap-3 lg:gap-4 group"
            >
              <Rocket size={20} className="lg:w-6 lg:h-6 group-hover:translate-y-[-4px] transition-transform duration-500" />
              {t.initiate_btn}
            </motion.button>
            
            {mounted && connected && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col md:flex-row items-center gap-8 lg:gap-28 px-10 lg:px-24 py-8 lg:py-12 rounded-3xl lg:rounded-[64px] glass-card border border-white/10 shadow-3xl relative overflow-hidden w-full max-w-lg lg:max-w-none"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/15 to-cyan-500/15" />
                <div className="text-center relative z-10 w-full md:w-auto">
                  <p className="text-[10px] lg:text-sm font-orbitron text-gray-500 uppercase tracking-[0.4em] lg:tracking-[0.6em] mb-2 lg:mb-4">MENTOR</p>
                  <p 
                    className="text-3xl lg:text-6xl font-orbitron font-black text-[var(--text-main)] uppercase tracking-widest cursor-pointer hover:text-[#b44fff] transition-colors"
                    onClick={() => setIsMentorModalOpen(true)}
                  >
                    {selectedMentor ? selectedMentor.name : 'NONE'}
                  </p>
                </div>
                <div className="hidden md:block w-px h-16 lg:h-24 bg-white/20 relative z-10" />
                <div className="text-center relative z-10 w-full md:w-auto">
                  <p className="text-[10px] lg:text-sm font-orbitron text-gray-500 uppercase tracking-[0.4em] lg:tracking-[0.6em] mb-2 lg:mb-4">{t.bank_status}</p>
                  <div className="flex items-center justify-center gap-3">
                    <Image src="/characters/Finguin_512.png" alt="Finquoin" width={48} height={48} className="lg:w-16 lg:h-16" />
                    <p className="text-3xl lg:text-6xl font-orbitron font-black text-[#ffd700]">{finquoin}</p>
                  </div>
                </div>
                <div className="hidden md:block w-px h-16 lg:h-24 bg-white/20 relative z-10" />
                <div className="text-center relative z-10 w-full md:w-auto">
                  <p className="text-[10px] lg:text-sm font-orbitron text-gray-500 uppercase tracking-[0.4em] lg:tracking-[0.6em] mb-2 lg:mb-4">{t.level_status}</p>
                  <p className="text-3xl lg:text-6xl font-orbitron font-black text-neon-purple">{totalXp} <span className="text-xs lg:text-lg text-gray-600 font-bold">XP</span></p>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>


        {/* Scroll hint - Hidden on very small screens */}
        <div 
          className="hidden sm:flex absolute bottom-16 left-1/2 -translate-x-1/2 flex-col items-center gap-4 text-gray-500 cursor-pointer hover:text-white transition-all group"
          onClick={() => missionRef.current?.scrollIntoView({ behavior: 'smooth' })}
        >
          <span className="font-orbitron text-[10px] lg:text-xs tracking-[0.6em] uppercase group-hover:tracking-[0.8em] transition-all">Deep Dive</span>
          <div className="w-6 h-10 lg:w-8 lg:h-12 rounded-full border-2 border-white/10 flex justify-center p-1.5">
            <motion.div 
              animate={{ y: [0, 16, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-[#00f5ff]" 
            />
          </div>
        </div>
      </section>

      {/* ── ACADEMY SUBSYSTEMS ──────────────────────── */}
      <section className="py-24 lg:py-48 px-6 relative overflow-hidden bg-[var(--bg-main)]/50">
        <div className="max-w-[1800px] mx-auto">
          <SavingsVault />
        </div>
      </section>

      {/* ── MISSIONS HUD ─────────────────────────────── */}
      <section ref={missionRef} className="py-32 lg:py-64 px-6 lg:px-10 bg-[var(--bg-main)]">
        <div className="max-w-[1800px] mx-auto">
          <div className="flex flex-col gap-16 lg:gap-32">
            
            {/* Header Area */}
            <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-12 border-b border-white/10 pb-12 lg:pb-20">
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 lg:gap-12">
                <div className="w-20 h-20 lg:w-28 lg:h-28 rounded-3xl lg:rounded-[40px] bg-[#b44fff15] flex items-center justify-center border border-[#b44fff30] shadow-[0_0_40px_rgba(180,79,255,0.15)]">
                  <Shield className="size-10 lg:size-14 text-[#b44fff]" />
                </div>
                <div className="flex flex-col">
                  <h2 className="font-orbitron text-4xl md:text-6xl lg:text-8xl font-black text-[var(--text-main)] tracking-tighter leading-none mb-4 lg:mb-6">OPERATIONAL GRID</h2>
                  <div className="flex flex-wrap items-center gap-4 lg:gap-8">
                    <span className="text-[10px] lg:text-sm text-gray-500 font-orbitron uppercase tracking-[0.4em] lg:tracking-[0.6em] font-bold">Sector 01 · The Awakening</span>
                    <div className="hidden sm:block w-2 h-2 rounded-full bg-[#00f5ff] animate-pulse" />
                    <span className="text-[10px] lg:text-sm font-orbitron text-[#00ff88] uppercase tracking-[0.3em] lg:tracking-[0.4em] font-black">All Systems Nominal</span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4 lg:gap-8 w-full lg:w-auto">
                <div className="flex-1 lg:flex-none px-6 lg:px-10 py-4 lg:py-6 rounded-2xl lg:rounded-[30px] border border-white/10 bg-white/5 backdrop-blur-2xl">
                  <span className="text-[9px] lg:text-xs font-orbitron text-gray-500 uppercase tracking-widest block mb-1 lg:mb-2.5 font-bold">Terminal</span>
                  <span className="text-sm lg:text-xl font-orbitron text-[#00ff88] uppercase font-black tracking-widest">Active</span>
                </div>
                <div className="flex-1 lg:flex-none px-6 lg:px-10 py-4 lg:py-6 rounded-2xl lg:rounded-[30px] border border-white/10 bg-white/5 backdrop-blur-2xl">
                  <span className="text-[9px] lg:text-xs font-orbitron text-gray-500 uppercase tracking-widest block mb-1 lg:mb-2.5 font-bold">Uptime</span>
                  <span className="text-sm lg:text-xl font-orbitron text-[var(--text-main)] uppercase font-black tracking-[0.1em]">99.9%</span>
                </div>
              </div>
            </div>

            {/* Mission Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-16">
              {MISSIONS.map((mission) => (
                <div key={mission.id} className="w-full">
                  <MissionCard
                    mission={mission}
                    completed={completedMissions.includes(mission.id)}
                    onAuthRequired={() => setIsAuthModalOpen(true)}
                  />
                </div>
              ))}
              {/* Fill remaining slots - Hidden on Mobile */}
              {MISSIONS.length % 3 !== 0 && Array.from({ length: 3 - (MISSIONS.length % 3) }).map((_, i) => (
                <div key={`empty-${i}`} className="hidden lg:flex rounded-[56px] border border-dashed border-white/10 bg-white/[0.01] items-center justify-center p-12">
                  <p className="font-orbitron text-xs text-gray-800 tracking-[0.6em] uppercase font-bold">Transmission Pending...</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────── */}
      <footer className="py-20 px-6 border-t border-[var(--border-main)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="font-orbitron text-xl font-black text-[var(--text-main)] mb-2">FINANS</h2>
            <p className="text-xs text-[var(--text-muted)] font-medium">© 2026 · FINANCIAL ANSWERS FOR EVERYONE</p>
          </div>
        </div>
      </footer>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />

      <MentorSelect
        isOpen={isMentorModalOpen}
        onSelect={handleMentorSelect}
      />
    </div>
  );
}
