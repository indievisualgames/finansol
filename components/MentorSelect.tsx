'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CHARACTERS, Character } from '@/lib/characters';
import { Check, User, Globe, Sparkles, Rocket } from 'lucide-react';
import Image from 'next/image';

interface MentorSelectProps {
  onSelect: (character: Character) => void;
  isOpen: boolean;
}

export default function MentorSelect({ onSelect, isOpen }: MentorSelectProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/90 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-6xl bg-[#0a0b10] border border-white/10 rounded-[40px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-8 md:p-12 border-b border-white/5 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 flex items-center justify-between">
            <div>
              <h2 className="font-orbitron text-3xl md:text-5xl font-black text-white mb-4 tracking-tighter uppercase">
                Choose Your <span className="neon-text-purple">Mentor</span>
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl">
                Select a guide to accompany you on your financial journey. Each mentor specializes in a different pillar of wealth.
              </p>
            </div>
            <div className="hidden lg:block relative w-32 h-32">
               <Image 
                 src="/characters/Finguin_512.png" 
                 alt="Finguin Mascot" 
                 fill
                 className="object-contain animate-bounce"
               />
            </div>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto p-8 md:p-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CHARACTERS.map((char) => (
                <motion.div
                  key={char.id}
                  whileHover={{ y: -5 }}
                  onClick={() => setSelectedId(char.id)}
                  className={`relative group cursor-pointer p-6 rounded-[32px] border-2 transition-all duration-500 ${
                    selectedId === char.id
                      ? 'border-[#b44fff] bg-[#b44fff]/10'
                      : 'border-white/5 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="aspect-square rounded-2xl bg-white/5 mb-6 overflow-hidden relative border border-white/5">
                     {/* Real Character Image */}
                    <div className="absolute inset-0">
                        <Image 
                          src={char.avatar} 
                          alt={char.name} 
                          fill 
                          className="object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    
                    {selectedId === char.id && (
                      <div className="absolute inset-0 bg-[#b44fff]/20 flex items-center justify-center backdrop-blur-sm">
                        <div className="w-12 h-12 rounded-full bg-[#b44fff] flex items-center justify-center shadow-lg">
                          <Check className="text-white" size={24} />
                        </div>
                      </div>
                    )}
                  </div>

                  <h3 className="font-orbitron text-xl font-bold text-white mb-2 uppercase tracking-tight">
                    {char.name}
                  </h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-orbitron px-2 py-1 rounded-md bg-white/5 text-gray-400 uppercase tracking-widest">
                        {char.origin}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-3 mb-4 leading-relaxed">
                    {char.bio}
                  </p>
                  
                  <div className="flex items-center gap-2 text-[#00f5ff]">
                    <Sparkles size={14} />
                    <span className="text-[10px] font-orbitron font-bold uppercase tracking-widest">{char.pillar}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-8 md:p-12 border-t border-white/5 bg-black/50 backdrop-blur-md flex justify-end items-center gap-8">
            <p className="text-gray-600 text-sm hidden md:block">
                You can change your mentor anytime in settings.
            </p>
            <button
              disabled={!selectedId}
              onClick={() => {
                const char = CHARACTERS.find(c => c.id === selectedId);
                if (char) onSelect(char);
              }}
              className={`btn-cyber px-12 py-5 rounded-2xl text-lg font-bold transition-all ${
                !selectedId ? 'opacity-30 grayscale cursor-not-allowed' : 'opacity-100'
              }`}
            >
              START JOURNEY
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
