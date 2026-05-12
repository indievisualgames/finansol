'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { GameEvents, EVENTS, MissionCompletePayload } from '@/game/EventBridge';

interface GameCanvasProps {
  sceneKey: string;
  missionId: number;
  onMissionComplete: (result: MissionCompletePayload) => void;
}

export default function GameCanvas({ sceneKey, missionId, onMissionComplete }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initGame = async () => {
      try {
        const { createPhaserGame } = await import('@/game/main');
        if (!mounted || !containerRef.current) return;

        gameRef.current = await createPhaserGame('game-container', sceneKey);
        if (mounted) setLoading(false);
      } catch (err: any) {
        console.error('Phaser init error:', err);
        if (mounted) {
          setError(err?.message ?? 'Failed to load game');
          setLoading(false);
        }
      }
    };

    // Listen for mission complete
    const unsub = GameEvents.on(EVENTS.MISSION_COMPLETE, (payload: MissionCompletePayload) => {
      onMissionComplete(payload);
    });

    initGame();

    // Fullscreen change listener
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);

    return () => {
      mounted = false;
      unsub();
      document.removeEventListener('fullscreenchange', handleFsChange);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [sceneKey, missionId, onMissionComplete]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 ${
        isFullscreen ? 'h-screen w-screen rounded-none' : 'aspect-[4/3] max-h-[70vh]'
      }`}
    >
      {/* Loading state */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0e1a] z-10">
          <div className="relative w-12 h-12 mb-4">
            <div className="absolute inset-0 rounded-full border-2 border-[#b44fff20]" />
            <div className="absolute inset-0 rounded-full border-t-2 border-[#b44fff] animate-spin" />
          </div>
          <p className="font-orbitron text-xs text-[#b44fff]">LOADING MISSION...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0e1a] z-10 p-8 text-center">
          <span className="text-3xl mb-4">⚠️</span>
          <p className="font-orbitron text-xs text-[#ff2d78]">{error}</p>
        </div>
      )}

      {/* Phaser canvas mount point */}
      <div
        id="game-container"
        className="w-full h-full"
        style={{
          background: '#0a0e1a',
          borderRadius: isFullscreen ? '0' : '16px',
          border: isFullscreen ? 'none' : '1px solid rgba(180,79,255,0.1)',
        }}
      />

      {/* Fullscreen Toggle */}
      {!loading && !error && (
        <button
          onClick={toggleFullscreen}
          className="absolute bottom-6 right-6 p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 text-white/60 hover:text-[#00f5ff] hover:border-[#00f5ff]/30 transition-all group z-20"
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? (
            <Minimize size={20} className="group-hover:scale-110 transition-transform" />
          ) : (
            <Maximize size={20} className="group-hover:scale-110 transition-transform" />
          )}
        </button>
      )}
    </div>
  );
}
