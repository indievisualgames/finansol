'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef, useEffect } from 'react';
import { Clock, Zap, Award, ChevronRight, Lock, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { AnimatePresence } from 'framer-motion';
import { TRANSLATIONS, Language } from '@/lib/translations';

interface MissionCardProps {
  mission: any;
  completed: boolean;
  onAuthRequired?: () => void;
}

export default function MissionCard({ mission, completed, onAuthRequired }: MissionCardProps) {
  const { connected } = useWallet();
  const isAvailable = !mission.comingSoon;
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Mouse position for dynamic gradient
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for gradient movement
  const springX = useSpring(mouseX, { damping: 20, stiffness: 100 });
  const springY = useSpring(mouseY, { damping: 20, stiffness: 100 });

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  // Gradient background string
  const gradientBg = useTransform(
    [springX, springY],
    ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, ${mission.accentColor}15, transparent 80%)`
  );

  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('finans_language') as Language;
    if (savedLang) setLanguage(savedLang);

    const handleStorage = () => {
      const lang = localStorage.getItem('finans_language') as Language;
      if (lang) setLanguage(lang);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const t = TRANSLATIONS[language];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onMouseMove={handleMouseMove}
      className={`group relative h-full flex flex-col rounded-[48px] overflow-hidden transition-all duration-700 glass-card ${
        isAvailable ? 'hover:-translate-y-4' : 'opacity-50 grayscale'
      }`}
    >
      {/* Dynamic Animated Gradient */}
      <motion.div 
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: gradientBg }}
      />

      {/* Banner Section */}
      <div className="relative h-64 w-full overflow-hidden shrink-0">
        <Image
          src={mission.bgImage || '/missions/marketplace-bg.png'}
          alt={mission.title}
          fill
          className={`object-cover transition-transform duration-[1.5s] ease-out ${isAvailable ? 'group-hover:scale-110' : ''}`}
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-[var(--bg-card)]/20 to-transparent" />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
        
        {/* Floating ID Tag */}
        <div className="absolute top-8 left-8 flex items-center gap-3">
          <div className="px-5 py-2 rounded-2xl bg-black/60 backdrop-blur-2xl border border-white/10 shadow-2xl">
            <span className="font-orbitron text-xs font-black text-white tracking-[0.2em] uppercase">
              M-0{mission.id}
            </span>
          </div>
          {mission.difficulty && (
            <div className="px-4 py-2 rounded-xl bg-white/5 backdrop-blur-xl border border-white/5">
              <span className="font-orbitron text-[9px] font-bold text-gray-400 tracking-widest uppercase">
                {mission.difficulty}
              </span>
            </div>
          )}
        </div>

        {/* Completion Badge */}
        {completed && (
          <div className="absolute top-8 right-8">
            <div className="flex items-center gap-2 px-5 py-2 rounded-2xl bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#00ff88] backdrop-blur-2xl shadow-[0_0_30px_rgba(0,255,136,0.2)]">
              <CheckCircle2 size={16} />
              <span className="font-orbitron text-[10px] font-black tracking-widest uppercase">{t.mission_secured}</span>
            </div>
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-10 flex flex-col flex-1 relative z-10">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-white/5" />
            <span className="font-orbitron text-[10px] font-black uppercase tracking-[0.4em] px-3" style={{ color: mission.accentColor }}>
              {mission.type}
            </span>
            <div className="h-px flex-1 bg-white/5" />
          </div>
          
          <h3 className="font-orbitron text-3xl font-black text-[var(--text-main)] mb-5 tracking-tight leading-tight transition-all duration-500 group-hover:tracking-normal">
            {mission.title.toUpperCase()}
          </h3>
          <p className="text-base text-[var(--text-muted)] leading-relaxed font-light line-clamp-3 group-hover:text-[var(--text-main)] transition-colors">
            {mission.subtitle}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-6 mb-12">
          <div className="p-6 rounded-[32px] bg-[var(--bg-pill)] border border-[var(--border-main)] group-hover:bg-[var(--bg-pill)] transition-all group-hover:border-var(--purple-primary)">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-xl bg-gray-500/10 flex items-center justify-center">
                <Clock size={16} className="text-gray-500" />
              </div>
              <p className="text-[10px] font-orbitron text-[var(--text-muted)] uppercase tracking-widest">{t.mission_time}</p>
            </div>
            <p className="text-xl font-orbitron font-black text-[var(--text-main)]">{mission.timeLimit}s</p>
          </div>
          <div className="p-6 rounded-[32px] bg-[var(--bg-pill)] border border-[var(--border-main)] group-hover:bg-[var(--bg-pill)] transition-all group-hover:border-var(--purple-primary)">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-xl bg-[#ffd700]/10 flex items-center justify-center">
                <Zap size={16} className="text-[#ffd700]" />
              </div>
              <p className="text-[10px] font-orbitron text-[var(--text-muted)] uppercase tracking-widest">{t.mission_yield}</p>
            </div>
            <p className="text-xl font-orbitron font-black text-[#ffd700]">{mission.xpReward} XP</p>
          </div>
        </div>

        {/* Bottom Action Area */}
        <div className="mt-auto pt-10 border-t border-white/5">
          {isAvailable ? (
            <div 
              onClick={() => {
                if (!connected) {
                  onAuthRequired?.();
                }
              }}
              className="block w-full"
            >
              <Link 
                href={connected ? `/mission/${mission.id}` : '#'} 
                className={`block w-full py-6 rounded-[24px] font-orbitron text-sm font-black tracking-[0.2em] transition-all duration-500 flex items-center justify-center gap-4 relative overflow-hidden group/btn ${
                  completed 
                    ? 'bg-[var(--bg-pill)] border border-[var(--border-main)] text-[var(--text-main)] hover:bg-[var(--bg-card)]' 
                    : 'bg-[#b44fff] text-white shadow-[0_20px_40px_rgba(180,79,255,0.3)] hover:shadow-[0_25px_50px_rgba(180,79,255,0.5)]'
                }`}
              >
                {/* Shine effect on button hover */}
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:animate-[shimmer_2s_infinite]" />
                
                <span className="relative z-10">{completed ? t.mission_reboot : t.mission_engage}</span>
                <ChevronRight size={20} className="relative z-10 group-hover/btn:translate-x-2 transition-transform duration-500" />
              </Link>
            </div>
          ) : (
            <div className="w-full py-6 rounded-[24px] bg-white/5 border border-dashed border-white/10 flex items-center justify-center gap-4 opacity-50 cursor-not-allowed">
              <Lock size={18} className="text-gray-600" />
              <span className="font-orbitron text-xs font-bold text-gray-600 tracking-widest uppercase">{t.mission_locked}</span>
            </div>
          )}
        </div>
      </div>

      {/* Side Decorative Element */}
      <div 
        className="absolute bottom-10 -right-4 w-24 h-24 opacity-[0.03] rotate-12 group-hover:opacity-[0.08] group-hover:scale-125 transition-all duration-700 pointer-events-none"
        style={{ color: mission.accentColor }}
      >
        <Award size={96} />
      </div>
    </motion.div>
  );
}
