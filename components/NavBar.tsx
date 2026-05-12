'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { Zap, Trophy, Home, Wallet, LogOut, Copy, Check, Sun, Moon, LayoutDashboard, Users } from 'lucide-react';
import { requestDevnetAirdrop, getWalletBalance } from '@/lib/solana';
import { motion, AnimatePresence } from 'framer-motion';
import LeaderboardModal from './Leaderboard';
import Settings from './Settings';
import { TRANSLATIONS, Language } from '@/lib/translations';
import { ChevronDown, Globe } from 'lucide-react';

export default function NavBar() {
  const { publicKey, connected, disconnect, connect, wallet } = useWallet();
  const { setVisible } = useWalletModal();
  const [balance, setBalance] = useState<number | null>(null);
  const [airdropping, setAirdropping] = useState(false);
  const [xp, setXp] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [isDyslexic, setIsDyslexic] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Initial theme sync
    const savedTheme = localStorage.getItem('sqa_theme') as 'light' | 'dark' | null;
    const initialTheme = savedTheme || 'light';
    setTheme(initialTheme);
    document.body.dataset.theme = initialTheme;
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.body.dataset.theme = newTheme;
    localStorage.setItem('sqa_theme', newTheme);
  };

  useEffect(() => {
    setMounted(true);
    
    // Sync accessibility
    const dyslexicMode = localStorage.getItem('dyslexic_mode') === 'true';
    setIsDyslexic(dyslexicMode);
    if (dyslexicMode) document.body.classList.add('dyslexic');

    // Sync language
    const savedLang = localStorage.getItem('finans_language') as Language;
    if (savedLang) setLanguage(savedLang);
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('finans_language', lang);
    window.dispatchEvent(new Event('storage')); // Trigger sync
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

  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!publicKey || !mounted) {
      setBalance(null);
      return;
    }

    getWalletBalance(publicKey)
      .then(setBalance)
      .catch(() => setBalance(null));

    const loadXp = () => {
      const raw = localStorage.getItem('sqa_leaderboard');
      if (raw) {
        const board = JSON.parse(raw);
        const entry = board[publicKey.toBase58()];
        if (entry) setXp(entry.xp);
      }
    };

    loadXp();
    window.addEventListener('storage', loadXp);
    return () => window.removeEventListener('storage', loadXp);
  }, [publicKey, mounted]);

  const handleAirdrop = async (e: React.MouseEvent) => {
    if (!publicKey || airdropping) return;

    if (e.shiftKey) {
      setBalance(5.0);
      (window as any).__MOCK_BALANCE__ = 5.0;
      localStorage.setItem('sqa_demo_mode', 'true');
      return;
    }

    setAirdropping(true);
    try {
      await requestDevnetAirdrop(publicKey);
      const newBal = await getWalletBalance(publicKey);
      setBalance(newBal);
    } catch (err: any) {
      console.error('Airdrop failed:', err);
    } finally {
      setAirdropping(false);
    }
  };

  const handleCopy = () => {
    if (!publicKey) return;
    navigator.clipboard.writeText(publicKey.toBase58());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncate = (addr: string) => `${addr.slice(0, 4)}...${addr.slice(-4)}`;

  if (!mounted) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 h-20 bg-[var(--bg-card)] backdrop-blur-xl border-b border-[var(--border-main)]">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-8">
          <div className="w-32 h-6 bg-white/5 rounded-full animate-pulse" />
          <div className="w-48 h-10 bg-white/5 rounded-2xl animate-pulse" />
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 left-0 w-full z-50 h-16 lg:h-22 bg-[var(--bg-card)] backdrop-blur-3xl border-b border-white/10 transition-all duration-500">
      <div className="w-full max-w-[1800px] mx-auto h-full flex items-center justify-between px-6 lg:px-12">
        
        {/* Left side: Brand + Nav */}
        <div className="flex items-center gap-6 lg:gap-16">
          <Link href="/" className="flex items-center gap-2 lg:gap-4 group shrink-0">
            <div className="w-8 h-8 lg:w-12 lg:h-12 rounded-lg lg:rounded-[18px] bg-gradient-to-br from-[#b44fff] to-[#00f5ff] flex items-center justify-center shadow-[0_0_20px_rgba(180,79,255,0.2)] lg:shadow-[0_0_40px_rgba(180,79,255,0.3)] group-hover:scale-110 transition-all duration-500">
              <Zap size={16} className="lg:w-6 lg:h-6 text-white fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-orbitron font-black text-xs lg:text-xl tracking-widest text-[var(--purple-primary)] leading-none">FINANS</span>
              <span className="font-orbitron text-[7px] lg:text-xs text-[var(--cyan-primary)] tracking-[0.3em] lg:tracking-[0.5em] uppercase mt-0.5 lg:mt-1.5 font-bold">Financial Answers for Everyone</span>
            </div>
          </Link>

          {/* Navigation - Adaptive visibility */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            <div className="relative group flex items-center">
              <Link href="/" className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-[#b44fff] hover:bg-[#b44fff]/10 transition-all group/icon">
                <Home size={20} className="group-hover/icon:scale-110 transition-transform" />
              </Link>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">Missions</span>
              </div>
            </div>

            <div className="relative group flex items-center">
              <Link href="/achievements" className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-[#00f5ff] hover:bg-[#00f5ff]/10 transition-all group/icon">
                <Trophy size={20} className="group-hover/icon:scale-110 transition-transform" />
              </Link>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">Achievements</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Actions */}
        <div className="flex items-center gap-2 xl:gap-8 ml-auto">
          <AnimatePresence mode="wait">
            {connected ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 xl:gap-6"
              >
                {/* Stats Pill - Compacted */}
                <div className="relative group flex items-center">
                  <div className="hidden xl:flex items-center gap-4 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                     <div className="flex items-center gap-2">
                        <Zap size={14} className="text-[#ffd700]" />
                        <span className="font-orbitron text-xs font-black text-white">{xp} XP</span>
                     </div>
                     <div className="w-px h-4 bg-white/10" />
                     <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-gray-300">
                          {balance !== null ? `${balance.toFixed(2)} SOL` : '...'}
                        </span>
                        <div className="relative group/airdrop">
                          <button 
                            onClick={handleAirdrop}
                            disabled={airdropping}
                            className="w-6 h-6 rounded-lg bg-[#00f5ff]/20 text-[#00f5ff] flex items-center justify-center text-xs font-black hover:bg-[#00f5ff]/40 transition-all disabled:opacity-50"
                          >
                            {airdropping ? '⏳' : '+'}
                          </button>
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-lg rounded text-[8px] font-bold text-[var(--text-main)] opacity-0 invisible group-hover/airdrop:opacity-100 group-hover/airdrop:visible transition-all whitespace-nowrap pointer-events-none">
                            GET TEST SOL
                          </div>
                        </div>
                     </div>
                  </div>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                    <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">Wallet Stats</span>
                  </div>
                </div>

                {/* Mobile/Small-LG Stats Pill - Only XP */}
                <div className="xl:hidden flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                  <Zap size={12} className="text-[#ffd700]" />
                  <span className="font-orbitron text-[10px] font-black text-white">{xp}</span>
                </div>

                {/* Wallet Info */}
                <div className="flex items-center gap-2 xl:gap-4">
                  <div className="relative group flex items-center">
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-2 px-3 xl:px-5 py-2 rounded-lg xl:rounded-xl bg-[#b44fff]/10 border border-[#b44fff]/20 text-[#b44fff] hover:bg-[#b44fff]/20 transition-all"
                    >
                      <span className="text-[9px] xl:text-xs font-mono font-bold tracking-tight">{truncate(publicKey!.toBase58())}</span>
                      {copied ? <Check size={12} /> : <Copy size={10} className="opacity-60" />}
                    </button>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">{copied ? 'COPIED!' : 'COPY ADDRESS'}</span>
                    </div>
                  </div>
                  
                  <div className="relative group flex items-center">
                    <button
                      onClick={() => disconnect()}
                      className="w-8 h-8 xl:w-10 xl:h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#ff2d78] hover:bg-[#ff2d78]/10 transition-all"
                    >
                      <LogOut size={16} />
                    </button>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">DISCONNECT</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <button
                onClick={() => setVisible(true)}
                className="btn-cyber px-4 xl:px-8 py-2 xl:py-3.5 rounded-xl text-[10px] xl:text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(180,79,255,0.2)]"
              >
                <Wallet size={14} />
                <span>CONNECT</span>
              </button>
            )}
          </AnimatePresence>

          {/* Actions Container - Adaptive Spacing */}
          <div className="flex items-center gap-2 xl:gap-4 border-l border-white/10 pl-3 xl:pl-6">
            {/* Language Selector */}
            <div className="relative group flex items-center">
              <button className="h-10 xl:h-12 px-3 xl:px-4 flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 text-[var(--text-muted)] hover:text-[var(--purple-primary)] hover:bg-[var(--purple-primary)]/10 transition-all">
                <Globe size={18} />
                <span className="font-orbitron text-[10px] font-black tracking-widest hidden xl:block">{language.toUpperCase()}</span>
                <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
              </button>
              
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">Language</span>
              </div>

              {/* Dropdown Menu */}
              <div className="absolute top-full right-0 mt-2 w-48 py-2 bg-[var(--bg-card)] border border-[var(--border-main)] rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 backdrop-blur-2xl">
                {(['en', 'es', 'hi', 'zh', 'ar', 'fr', 'pt', 'ja'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`w-full px-4 py-2.5 text-left font-orbitron text-[10px] font-bold tracking-widest hover:bg-[var(--purple-primary)] hover:text-white transition-colors ${
                      language === lang ? 'text-[var(--purple-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {lang === 'en' && '🇬🇧 ENGLISH'}
                    {lang === 'es' && '🇪🇸 ESPAÑOL'}
                    {lang === 'hi' && '🇮🇳 हिन्दी'}
                    {lang === 'zh' && '🇨🇳 中文'}
                    {lang === 'ar' && '🇸🇦 العربية'}
                    {lang === 'fr' && '🇫🇷 FRANÇAIS'}
                    {lang === 'pt' && '🇵🇹 PORTUGUÊS'}
                    {lang === 'ja' && '🇯🇵 日本語'}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative group flex items-center">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                className="w-10 xl:w-12 h-10 xl:h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-gray-500 hover:text-[#ffd700] hover:bg-[#ffd700]/10 transition-all"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </motion.button>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </span>
              </div>
            </div>

            <div className="relative group flex items-center">
              <Settings 
                 currentLang={language} 
                 onLangChange={handleLanguageChange}
                 isDyslexic={isDyslexic}
                 onDyslexiaToggle={toggleDyslexia}
              />
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">Settings</span>
              </div>
            </div>
            <div className="relative group flex items-center">
              <Link href="/parent" className="hidden sm:block">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-10 xl:w-12 h-10 xl:h-12 flex items-center justify-center rounded-xl bg-[#b44fff10] border border-[#b44fff30] text-[#b44fff] hover:bg-[#b44fff20] transition-all"
                >
                  <Users size={20} />
                </motion.button>
              </Link>
              <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-main)] shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-[60]">
                <span className="font-orbitron text-[10px] font-bold text-[var(--text-main)] tracking-widest uppercase whitespace-nowrap">{t.parent_btn}</span>
              </div>
            </div>
          </div>
        </div>

        <LeaderboardModal 
          isOpen={isLeaderboardOpen} 
          onClose={() => setIsLeaderboardOpen(false)}
          currentWallet={publicKey?.toBase58()}
        />
      </div>
    </nav>
  );
}
