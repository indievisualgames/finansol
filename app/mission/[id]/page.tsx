'use client';

import { useState, useCallback, use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import Link from 'next/link';
import { ArrowLeft, Zap, Clock, ShieldCheck, Play, Info } from 'lucide-react';
import dynamic from 'next/dynamic';
import { MISSIONS } from '@/lib/missions';
import { MissionCompletePayload } from '@/game/EventBridge';
import { motion, AnimatePresence } from 'framer-motion';
import { CHARACTERS, Character } from '@/lib/characters';
import BriefingModal from '@/components/BriefingModal';
import { useEconomy } from '@/lib/economy';

// Dynamically import heavy components
const GameCanvas = dynamic(() => import('@/components/GameCanvas'), { ssr: false });
const MintModal = dynamic(() => import('@/components/MintModal'), { ssr: false });
const HUD = dynamic(() => import('@/components/HUD'), { ssr: false });

interface MissionPageProps {
  params: Promise<{ id: string }>;
}

export default function MissionPage({ params }: MissionPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [balance, setBalance] = useState<number | null>(null);
  const { publicKey, connected } = useWallet();
  const [missionResult, setMissionResult] = useState<MissionCompletePayload | null>(null);
  const [briefingDone, setBriefingDone] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mentor, setMentor] = useState<Character | null>(null);
  const { addFinquoin, addXp } = useEconomy();

  useEffect(() => {
    setMounted(true);
    const savedMentorId = localStorage.getItem('finans_mentor_id');
    if (savedMentorId) {
      const char = CHARACTERS.find(c => c.id === savedMentorId);
      if (char) setMentor(char);
    }
  }, []);

  useEffect(() => {
    if (!publicKey || !mounted) return;

    const updateBalance = async () => {
      const { getWalletBalance } = await import('@/lib/solana');
      const b = await getWalletBalance(publicKey);
      setBalance(b);
    };

    updateBalance();
    
    // Poll every 3 seconds while on this page
    const interval = setInterval(updateBalance, 3000);
    return () => clearInterval(interval);
  }, [publicKey, mounted]);

  const missionId = parseInt(id, 10);
  const mission = MISSIONS.find((m) => m.id === missionId);

  const handleMissionComplete = useCallback((result: MissionCompletePayload) => {
    setMissionResult(result);
    
    // Reward the player
    if (mission) {
      addFinquoin(mission.xpReward); 
      addXp(mission.xpReward, mission.pillar, result.score);
    }
  }, [mission, addFinquoin, addXp]);

  if (!mounted) return null;

  if (!mission || isNaN(missionId)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)]">
        <div className="text-center p-8 glass-card rounded-3xl">
          <div className="text-7xl mb-6">🔍</div>
          <h2 className="font-orbitron text-2xl font-black text-[#ff2d78] mb-6 uppercase tracking-widest">Target Lost</h2>
          <Link href="/" className="btn-cyber px-12 py-4 rounded-2xl text-sm inline-block">Return to Base</Link>
        </div>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-main)]">
        <div className="glass-card p-12 max-w-md text-center rounded-[40px] border-[var(--border-main)]">
          <div className="w-20 h-20 rounded-3xl bg-[#b44fff20] flex items-center justify-center mx-auto mb-8">
            <ShieldCheck size={40} className="text-[#b44fff]" />
          </div>
          <h2 className="font-orbitron text-2xl font-black text-[var(--text-main)] mb-4 uppercase tracking-widest">Authentication Required</h2>
          <p className="text-sm text-gray-500 mb-10 leading-relaxed italic">"Secure your identity to access restricted academy operations."</p>
          <Link href="/" className="btn-cyber px-12 py-4 rounded-2xl text-sm inline-block w-full">Connect Wallet</Link>
        </div>
      </div>
    );
  }

  // Balance Gate (Minimum 0.01 SOL)
  if (balance !== null && balance < 0.01) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-main)]">
        <div className="glass-card p-12 max-w-md text-center rounded-[40px] border-[var(--border-main)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#ff2d78]" />
          <div className="w-20 h-20 rounded-3xl bg-[#ff2d7820] flex items-center justify-center mx-auto mb-8">
            <Zap size={40} className="text-[#ff2d78]" />
          </div>
          <h2 className="font-orbitron text-2xl font-black text-[var(--text-main)] mb-4 uppercase tracking-widest">Insufficient Fuel</h2>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            Academy missions require a minimum of <span className="text-[#ff2d78] font-bold">0.01 SOL</span> to cover on-chain synchronization. 
            Current balance: <span className="text-[var(--text-main)] font-mono">{balance.toFixed(4)} SOL</span>
          </p>
          <div className="flex flex-col gap-4">
            <Link href="/" className="btn-cyber-red px-12 py-4 rounded-2xl text-sm inline-block w-full">Fuel Up at Hub</Link>
            <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold">Tip: Use the Airdrop button in the navbar</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 pt-28 pb-20 bg-[var(--bg-main)]">
      <div className="max-w-5xl mx-auto">
        {/* Navigation */}
        <div className="flex items-center gap-6 mb-10">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-500 hover:text-[#b44fff] transition-all group"
          >
            <div className="w-8 h-8 rounded-full border border-[var(--border-main)] flex items-center justify-center group-hover:border-[#b44fff50]">
              <ArrowLeft size={14} />
            </div>
            <span className="font-orbitron text-[10px] font-bold tracking-widest uppercase">Hub</span>
          </Link>
          <div className="h-4 w-px border-[var(--border-main)]" />
          <div className="flex flex-col">
            <p className="text-[11px] font-orbitron font-bold text-gray-600 uppercase tracking-widest mb-1">Mission 0{mission.id}</p>
            <h1 className="font-orbitron text-2xl font-black text-[var(--text-main)] leading-none" style={{ color: mission.accentColor }}>
              {mission.title.toUpperCase()}
            </h1>
          </div>
        </div>

        {/* MISSION INTERFACE */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {!briefingDone && mission && mentor ? (
              <BriefingModal
                isOpen={!briefingDone}
                mentor={mentor}
                mission={mission}
                onStart={() => setBriefingDone(true)}
              />
            ) : !briefingDone ? (
              <div className="flex items-center justify-center p-20 glass-card rounded-[56px]">
                  <p className="font-orbitron text-gray-500 uppercase tracking-widest animate-pulse">Initializing Mission Data...</p>
              </div>
            ) : (
              <motion.div
                key="game"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                {/* HUD */}
                <HUD
                  missionName={mission?.subtitle || ''}
                  maxScore={mission?.maxScore || 0}
                  lives={3}
                />

                {/* Game canvas */}
                <GameCanvas
                  sceneKey={mission?.sceneKey || ''}
                  missionId={mission?.id || 0}
                  onMissionComplete={handleMissionComplete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mint modal */}
        {missionResult && (
          <MintModal
            result={missionResult}
            onClose={() => {
              setMissionResult(null);
              router.push('/');
            }}
          />
        )}
      </div>
    </div>
  );
}
