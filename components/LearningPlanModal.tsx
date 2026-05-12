'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Target, CheckCircle2, X, Star, ArrowRight } from 'lucide-react';
import { MISSIONS } from '@/lib/missions';

interface LearningPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LEARNING_PLANS = {
  'NFT Detective': {
    objectives: ['Identify digital ownership', 'Spot pixel manipulation', 'Understand rarity'],
    activities: ['Image comparison', 'Metadata audit', 'Value estimation'],
    outcome: 'Student can distinguish between authentic and fraudulent digital assets.'
  },
  'Phish Fighter': {
    objectives: ['URL pattern recognition', 'Malicious intent detection', 'Data privacy'],
    activities: ['Email sorting', 'Link verification', 'Shield activation'],
    outcome: 'Student demonstrates safe browsing habits and threat identification.'
  },
  'Quiz Master': {
    objectives: ['Financial terminology', 'Safety protocols', 'Logic reasoning'],
    activities: ['Speed trivia', 'Scenario matching', 'Fact vs Fiction'],
    outcome: 'Student masters the basic vocabulary of the digital economy.'
  },
  'Barter Master': {
    objectives: ['Value exchange', 'Negotiation basics', 'Double coincidence of wants'],
    activities: ['Item trading', 'Market evaluation', 'Inventory management'],
    outcome: 'Student understands how value was exchanged before currency existed.'
  },
  'Master Baker': {
    objectives: ['Labor to income ratio', 'Production efficiency', 'Career paths'],
    activities: ['Pastry crafting', 'Customer service', 'Resource management'],
    outcome: 'Student connects physical effort with financial reward.'
  },
  'Wise Spender': {
    objectives: ['Prioritization', 'Delayed gratification', 'Necessity vs Luxury'],
    activities: ['Item sorting', 'Budget allocation', 'Impulse control'],
    outcome: 'Student can make rational spending choices based on a budget.'
  },
  'Digital Alchemist': {
    objectives: ['Physical vs Digital', 'Asset conversion', 'Tokenization basics'],
    activities: ['Material scanning', 'Digital minting', 'Format transformation'],
    outcome: 'Student understands how physical value translates into the digital world.'
  },
  'Blockchain Architect': {
    objectives: ['Decentralized trust', 'Block immutability', 'Network verification'],
    activities: ['Chain building', 'Hash matching', 'Transaction signing'],
    outcome: 'Student grasps the core mechanics of blockchain security.'
  }
};

export default function LearningPlanModal({ isOpen, onClose }: LearningPlanModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-2xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-5xl bg-[var(--bg-card)] border border-[var(--border-main)] rounded-[48px] p-10 md:p-16 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col transition-colors duration-500"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-12 flex-shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#b44fff]/20 border border-[#b44fff]/30 flex items-center justify-center shadow-[0_0_30px_rgba(180,79,255,0.2)]">
                  <BookOpen size={32} className="text-[#b44fff]" />
                </div>
                <div>
                  <h2 className="font-orbitron text-3xl font-black text-[var(--text-main)] tracking-tighter uppercase">Finans <span className="text-[#b44fff]">Syllabus</span></h2>
                  <p className="text-xs font-orbitron text-[var(--text-muted)] uppercase tracking-[0.4em] mt-1">Pedagogical Roadmap · V2.0.4</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-14 h-14 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-main)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)] transition-all"
              >
                <X size={24} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {MISSIONS.map((mission) => {
                  const plan = LEARNING_PLANS[mission.badgeName as keyof typeof LEARNING_PLANS] || {
                    objectives: ['Generic Financial Literacy', 'Basic Mechanics'],
                    activities: ['Gameplay Interaction'],
                    outcome: 'General understanding of currency.'
                  };
                  
                  return (
                    <div key={mission.id} className="glass-card p-10 rounded-[40px] border-[var(--border-main)] hover:border-[#b44fff30] transition-all relative overflow-hidden group">
                      {/* Accent Line */}
                      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b opacity-40 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: mission.accentColor }} />
                      
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <p className="text-[10px] font-orbitron font-black uppercase tracking-widest mb-2" style={{ color: mission.accentColor }}>{mission.pillar}</p>
                          <h3 className="text-2xl font-orbitron font-black text-[var(--text-main)] uppercase">{mission.badgeName}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-[var(--bg-pill)] border border-[var(--border-main)] flex items-center justify-center text-[var(--text-muted)] group-hover:text-[#b44fff] transition-all">
                           <Target size={20} />
                        </div>
                      </div>

                      <div className="space-y-8">
                        {/* Objectives */}
                        <div className="space-y-4">
                          <p className="text-[10px] font-orbitron text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                             <Star size={12} className="text-[#ffd700]" /> Objectives
                          </p>
                          <ul className="grid grid-cols-1 gap-2">
                            {plan.objectives.map((obj, i) => (
                              <li key={i} className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#b44fff]/30" />
                                {obj}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Activities */}
                        <div className="space-y-4">
                          <p className="text-[10px] font-orbitron text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                             <ArrowRight size={12} className="text-[#00f5ff]" /> Core Activities
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {plan.activities.map((act, i) => (
                              <span key={i} className="px-3 py-1.5 rounded-lg bg-[var(--bg-pill)] border border-[var(--border-main)] text-[10px] font-orbitron text-[var(--text-main)] uppercase">
                                {act}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Outcome */}
                        <div className="p-6 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-main)] mt-4">
                          <p className="text-[9px] font-orbitron text-[var(--text-muted)] font-bold uppercase tracking-widest mb-3">Expected Outcome</p>
                          <p className="text-xs text-[#00ff88] leading-relaxed font-bold">
                            {plan.outcome}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
             <div className="mt-12 pt-8 border-t border-[var(--border-main)] flex items-center justify-between flex-shrink-0">
               <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-orbitron uppercase tracking-widest font-bold">
                  <CheckCircle2 size={16} className="text-[#00ff88]" />
                  Curriculum Aligned with Global Financial Standards
               </div>
               <button 
                 onClick={onClose}
                 className="px-10 py-4 rounded-2xl bg-[#b44fff] text-[var(--text-main)] font-orbitron font-black tracking-widest hover:shadow-[0_0_40px_rgba(180,79,255,0.4)] transition-all uppercase"
               >
                 Close Syllabus
               </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
