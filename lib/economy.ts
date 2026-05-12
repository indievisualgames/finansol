'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  createdAt: number;
}

interface EconomyState {
  finquoin: number;
  xp: number;
  savingsGoals: SavingsGoal[];
  pillarProgress: Record<string, { xp: number; missionsCompleted: number; avgScore: number }>;
  
  // Actions
  addFinquoin: (amount: number) => void;
  spendFinquoin: (amount: number) => boolean;
  addXp: (amount: number, pillar: string, score: number) => void;
  
  // Savings Actions
  addSavingsGoal: (name: string, target: number) => void;
  contributeToGoal: (goalId: string, amount: number) => boolean;
  removeGoal: (goalId: string) => void;
}

export const useEconomy = create<EconomyState>()(
  persist(
    (set, get) => ({
      finquoin: 100, // Starting balance
      xp: 0,
      savingsGoals: [],
      pillarProgress: {
        'Understanding Money': { xp: 0, missionsCompleted: 0, avgScore: 0 },
        'Earning Money': { xp: 0, missionsCompleted: 0, avgScore: 0 },
        'Spending Wisely': { xp: 0, missionsCompleted: 0, avgScore: 0 },
        'Saving Goals': { xp: 0, missionsCompleted: 0, avgScore: 0 },
        'Investing Basics': { xp: 0, missionsCompleted: 0, avgScore: 0 },
        'Banking Fundamentals': { xp: 0, missionsCompleted: 0, avgScore: 0 },
        'Digital Economy': { xp: 0, missionsCompleted: 0, avgScore: 0 },
      },

      addFinquoin: (amount) => set((state) => ({ finquoin: state.finquoin + amount })),
      
      spendFinquoin: (amount) => {
        const { finquoin } = get();
        if (finquoin >= amount) {
          set({ finquoin: finquoin - amount });
          return true;
        }
        return false;
      },

      addXp: (amount, pillar, score) => set((state) => {
        const currentPillar = state.pillarProgress[pillar] || { xp: 0, missionsCompleted: 0, avgScore: 0 };
        const newCompleted = currentPillar.missionsCompleted + 1;
        const newAvgScore = ((currentPillar.avgScore * currentPillar.missionsCompleted) + score) / newCompleted;

        return {
          xp: state.xp + amount,
          pillarProgress: {
            ...state.pillarProgress,
            [pillar]: {
              xp: currentPillar.xp + amount,
              missionsCompleted: newCompleted,
              avgScore: newAvgScore,
            }
          }
        };
      }),

      addSavingsGoal: (name, target) => set((state) => ({
        savingsGoals: [
          ...state.savingsGoals,
          {
            id: Math.random().toString(36).substring(7),
            name,
            target,
            current: 0,
            createdAt: Date.now(),
          }
        ]
      })),

      contributeToGoal: (goalId, amount) => {
        const { finquoin, savingsGoals } = get();
        if (finquoin >= amount) {
          set({
            finquoin: finquoin - amount,
            savingsGoals: savingsGoals.map(goal => 
              goal.id === goalId 
                ? { ...goal, current: goal.current + amount }
                : goal
            )
          });
          return true;
        }
        return false;
      },

      removeGoal: (goalId) => set((state) => ({
        savingsGoals: state.savingsGoals.filter(g => g.id !== goalId)
      })),
    }),
    {
      name: 'finans-economy-storage',
    }
  )
);
