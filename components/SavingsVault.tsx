'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEconomy } from '@/lib/economy';
import { Plus, PiggyBank, Target, Trash2, ArrowUpRight, TrendingUp } from 'lucide-react';
import Image from 'next/image';

export default function SavingsVault() {
  const { finquoin, savingsGoals, addSavingsGoal, contributeToGoal, removeGoal } = useEconomy();
  const [isAdding, setIsAdding] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState(500);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGoalName && newGoalTarget > 0) {
      addSavingsGoal(newGoalName, newGoalTarget);
      setNewGoalName('');
      setIsAdding(false);
    }
  };

  return (
    <section className="glass-card p-8 md:p-12 rounded-[56px] border-white/5 relative overflow-hidden">
      {/* Decorative BG */}
      <div className="absolute top-[-10%] right-[-5%] w-64 h-64 bg-[#ffd700] opacity-[0.03] blur-[80px]" />
      
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-[#ffd70010] border border-[#ffd70030] flex items-center justify-center shadow-[0_0_40px_rgba(255,215,0,0.1)]">
              <PiggyBank className="size-10 text-[#ffd700]" />
            </div>
            <div>
              <h2 className="font-orbitron text-4xl font-black text-white tracking-tighter uppercase mb-2">The Vault</h2>
              <p className="text-gray-500 font-medium tracking-wide">Set goals and watch your <span className="text-[#ffd700]">Finquoin</span> grow.</p>
            </div>
          </div>

          <button
            onClick={() => setIsAdding(true)}
            className="btn-cyber px-8 py-4 rounded-2xl flex items-center gap-3 bg-[#ffd700] text-black hover:shadow-[0_0_30px_rgba(255,215,0,0.4)] shadow-none"
          >
            <Plus size={20} />
            NEW GOAL
          </button>
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {savingsGoals.map((goal) => {
              const progress = Math.min((goal.current / goal.target) * 100, 100);
              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="p-8 rounded-[40px] bg-white/[0.02] border border-white/5 relative group hover:border-[#ffd70030] transition-all"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-orbitron text-xl font-bold text-white uppercase truncate pr-4">{goal.name}</h3>
                    <button 
                      onClick={() => removeGoal(goal.id)}
                      className="p-2 rounded-xl bg-white/5 text-gray-600 hover:text-red-500 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mb-8">
                    <div className="flex justify-between text-xs font-orbitron font-bold mb-3">
                      <span className="text-gray-500">PROGRESS</span>
                      <span className="text-[#ffd700]">{Math.floor(progress)}%</span>
                    </div>
                    <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-gradient-to-r from-[#ffd700] to-[#ffaa00] shadow-[0_0_15px_rgba(255,215,0,0.5)]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                       <Image src="/characters/Finguin_512.png" alt="Finquoin" width={24} height={24} className="opacity-80" />
                       <span className="text-2xl font-orbitron font-black text-white">{goal.current} <span className="text-[10px] text-gray-600">/ {goal.target}</span></span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    {[10, 50, 100].map((amount) => (
                      <button
                        key={amount}
                        disabled={finquoin < amount}
                        onClick={() => contributeToGoal(goal.id, amount)}
                        className={`flex-1 py-3 rounded-xl font-orbitron text-[10px] font-black transition-all ${
                          finquoin >= amount 
                            ? 'bg-white/5 text-[#ffd700] hover:bg-[#ffd700] hover:text-black' 
                            : 'bg-white/[0.01] text-gray-800 cursor-not-allowed border border-white/5'
                        }`}
                      >
                        +{amount}
                      </button>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Empty State */}
          {savingsGoals.length === 0 && !isAdding && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-full bg-white/[0.02] flex items-center justify-center mb-6">
                    <TrendingUp size={40} className="text-gray-800" />
                </div>
                <p className="font-orbitron text-xs text-gray-700 tracking-[0.4em] uppercase font-bold">No Active Goals</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Goal Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0a0b10] border border-[#ffd70030] rounded-[48px] p-10 md:p-14 shadow-[0_0_100px_rgba(255,215,0,0.15)] overflow-hidden"
            >
              {/* Decorative Accent */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-[#ffd700] to-transparent opacity-50" />
              
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-[#ffd70010] flex items-center justify-center border border-[#ffd70030]">
                  <Target size={24} className="text-[#ffd700]" />
                </div>
                <h3 className="font-orbitron text-3xl font-black text-white uppercase tracking-tighter">NEW <span className="text-[#ffd700]">GOAL</span></h3>
              </div>

              <form onSubmit={handleAddGoal} className="space-y-8">
                <div className="space-y-2">
                  <label className="block text-[10px] font-orbitron text-gray-500 uppercase tracking-[0.4em] mb-4 font-bold">What are you saving for?</label>
                  <div className="relative">
                    <input
                      autoFocus
                      type="text"
                      value={newGoalName}
                      onChange={(e) => setNewGoalName(e.target.value)}
                      placeholder="E.g., Hoverboard, Pet Robot..."
                      className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 text-white font-orbitron focus:border-[#ffd700] focus:bg-[#ffd700]/5 outline-none transition-all placeholder:text-gray-700"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-orbitron text-gray-500 uppercase tracking-[0.4em] mb-4 font-bold">Target Finquoin</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={newGoalTarget}
                      onChange={(e) => setNewGoalTarget(parseInt(e.target.value))}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 text-[#ffd700] font-orbitron font-black text-2xl focus:border-[#ffd700] focus:bg-[#ffd700]/5 outline-none transition-all"
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-600 font-orbitron text-[10px] font-bold">FQ</div>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="btn-cyber flex-1 px-8 py-5 rounded-2xl bg-[#ffd700] text-black font-black"
                  >
                    CREATE GOAL
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="px-8 py-5 rounded-2xl border border-white/10 text-gray-500 font-orbitron text-xs font-bold uppercase tracking-widest"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
