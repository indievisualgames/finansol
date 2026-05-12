'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useWallet } from '@solana/wallet-adapter-react';
import { ExternalLink, Zap, Award, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MissionCompletePayload } from '@/game/EventBridge';
import { mintNftBadge, awardXpLocally, markMissionCompleted } from '@/lib/rewards';
import { MISSIONS, BADGE_METADATA } from '@/lib/missions';
import { explorerUrl } from '@/lib/solana';

interface MintModalProps {
  result: MissionCompletePayload;
  onClose: () => void;
}

type MintState = 'idle' | 'minting' | 'success' | 'error';

export default function MintModal({ result, onClose }: MintModalProps) {
  const wallet = useWallet();
  const [mintState, setMintState] = useState<MintState>('idle');
  const [mintAddress, setMintAddress] = useState('');
  const [mintError, setMintError] = useState('');
  const [xpAwarded, setXpAwarded] = useState(false);

  const mission = MISSIONS.find((m) => m.id === result.missionId);
  const badge = mission ? BADGE_METADATA[mission.badgeId] : null;
  const scorePercent = Math.round((result.score / result.maxScore) * 100);
  const passed = scorePercent >= 50;

  // Award XP immediately on mount
  useEffect(() => {
    if (wallet.publicKey && !xpAwarded && passed) {
      awardXpLocally(wallet.publicKey.toBase58(), result.missionId, mission?.xpReward ?? 0, result.score);
      markMissionCompleted(wallet.publicKey.toBase58(), result.missionId);
      setXpAwarded(true);
    }
  }, [wallet.publicKey]);

  const handleMint = async () => {
    if (!wallet.connected || !mission) return;
    setMintState('minting');
    setMintError('');

    try {
      const res = await mintNftBadge(wallet, mission.badgeId);
      if (res.success && res.mintAddress) {
        setMintAddress(res.mintAddress);
        setMintState('success');
      } else {
        setMintError(res.error ?? 'Minting failed');
        setMintState('error');
      }
    } catch (err: any) {
      console.error('Final minting error:', err);
      setMintError(err?.message ?? 'An unexpected error occurred during minting.');
      setMintState('error');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="glass-card w-full max-w-md relative overflow-hidden"
        >
          {/* Animated top border */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#b44fff] via-[#00f5ff] to-[#b44fff] animate-[shimmer_2s_linear_infinite] bg-[length:200%_100%]" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>

          <div className="p-6">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">{passed ? '🎉' : '😤'}</div>
              <h2 className="font-orbitron text-xl font-bold mb-1" style={{ color: passed ? '#00f5ff' : '#ff2d78' }}>
                {passed ? 'MISSION COMPLETE!' : 'TRY HARDER!'}
              </h2>
              <p className="text-gray-400 text-sm">{mission?.title} — {mission?.subtitle}</p>
            </div>

            {/* Score display */}
            <div className="flex items-center justify-center gap-6 mb-6">
              <div className="text-center">
                <div className="font-orbitron text-3xl font-bold neon-text-gold">{result.score}</div>
                <div className="text-xs text-gray-500 mt-1">SCORE</div>
              </div>
              <div className="h-12 w-px bg-[rgba(255,255,255,0.1)]" />
              <div className="text-center">
                <div className="font-orbitron text-3xl font-bold" style={{ color: scorePercent >= 80 ? '#00f5ff' : scorePercent >= 50 ? '#ffd700' : '#ff2d78' }}>
                  {scorePercent}%
                </div>
                <div className="text-xs text-gray-500 mt-1">ACCURACY</div>
              </div>
              <div className="h-12 w-px bg-[rgba(255,255,255,0.1)]" />
              <div className="text-center">
                <div className="font-orbitron text-3xl font-bold text-[#b44fff]">{result.timeTaken}s</div>
                <div className="text-xs text-gray-500 mt-1">TIME</div>
              </div>
            </div>

            {/* XP awarded */}
            {passed && (
              <div className="flex items-center justify-center gap-2 mb-6 px-4 py-2 rounded-full bg-[rgba(255,215,0,0.1)] border border-[rgba(255,215,0,0.3)]">
                <Zap size={14} className="text-[#ffd700]" />
                <span className="font-orbitron text-sm text-[#ffd700]">+{mission?.xpReward} XP AWARDED</span>
                {result.perfect && <span className="text-xs text-[#ffd700]">⭐ PERFECT!</span>}
              </div>
            )}

            {/* NFT badge section */}
            {passed && badge && (
              <div className="mb-6">
                <div className="text-center text-xs text-gray-500 mb-3 font-orbitron">NFT ACHIEVEMENT BADGE</div>

                {mintState !== 'success' ? (
                  <div className="flex items-center gap-4 glass-card-cyan p-4 rounded-xl">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-[rgba(180,79,255,0.3)]">
                      <Image src={badge.image} alt={badge.name} fill className="object-cover" />
                      <div className="absolute inset-0 badge-shimmer" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-orbitron text-sm font-bold text-[#b44fff] mb-0.5">{badge.name}</div>
                      <div className="text-xs text-gray-400 leading-relaxed line-clamp-2">{badge.description}</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-[rgba(0,255,136,0.05)] border border-[rgba(0,255,136,0.3)]">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                      <Image src={badge.image} alt={badge.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                    <a 
                      href={`https://explorer.solana.com/address/${mintAddress}?cluster=devnet`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 mb-1 hover:brightness-125 transition-all group"
                    >
                      <Award size={14} className="text-[#00ff88] group-hover:scale-110 transition-transform" />
                      <span className="font-orbitron text-xs text-[#00ff88] font-bold">MINTED ON CHAIN!</span>
                    </a>
                      <div className="text-xs text-gray-400 font-mono truncate">{mintAddress}</div>
                      <a
                        href={`https://explorer.solana.com/address/${mintAddress}?cluster=devnet`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-[#00f5ff] mt-1 hover:underline"
                      >
                        View on Solana Explorer <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error display */}
            {mintState === 'error' && (
              <div className="mb-4 p-3 rounded-xl bg-[rgba(255,45,120,0.1)] border border-[rgba(255,45,120,0.3)]">
                <p className="text-xs text-[#ff2d78] text-center">{mintError}</p>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              {passed && mintState !== 'success' && (
                <button
                  onClick={handleMint}
                  disabled={mintState === 'minting' || !wallet.connected}
                  className="btn-cyber w-full py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {mintState === 'minting' ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>MINTING NFT BADGE...</span>
                    </>
                  ) : (
                    <>
                      <Award size={16} />
                      <span>CLAIM NFT BADGE</span>
                    </>
                  )}
                </button>
              )}

              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl font-orbitron text-xs text-gray-400 hover:text-white border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.2)] transition-all"
              >
                {passed ? 'BACK TO HUB' : 'TRY AGAIN'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
