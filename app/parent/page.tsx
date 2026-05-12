'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useEconomy } from '@/lib/economy';
import { CHARACTERS } from '@/lib/characters';
import PillarChart from '@/components/PillarChart';
import { 
  BarChart3, 
  ShieldCheck, 
  Download, 
  Settings, 
  Users, 
  Clock, 
  Award,
  ChevronRight,
  LayoutDashboard,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import LearningPlanModal from '@/components/LearningPlanModal';
import { TRANSLATIONS, Language } from '@/lib/translations';

export default function ParentDashboard() {
  const { xp, finquoin, pillarProgress } = useEconomy();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    setMounted(true);
    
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

  if (!mounted) return null;

  // Calculate high-level metrics
  const totalMissions = Object.values(pillarProgress).reduce((acc, p) => acc + p.missionsCompleted, 0);
  const avgComprehension = Object.values(pillarProgress).reduce((acc, p) => acc + (p.missionsCompleted > 0 ? (p.avgScore / 300) * 100 : 0), 0) / 7;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-500">
      {/* Sidebar - Desktop Only */}
      <aside className="fixed left-0 top-0 h-full w-24 lg:w-72 border-r border-[var(--border-main)] bg-[var(--bg-card)] z-50 flex flex-col p-6 transition-colors duration-500">
        <Link href="/" className="flex items-center gap-4 mb-16 px-4 group">
          <div className="w-10 h-10 rounded-xl bg-[#b44fff10] border border-[#b44fff30] flex items-center justify-center group-hover:scale-110 transition-transform">
             <ArrowLeft size={18} className="text-[#b44fff]" />
          </div>
          <span className="font-orbitron font-black text-sm tracking-tighter hidden lg:block uppercase text-[var(--text-main)]">{t.dash_hub}</span>
        </Link>

        <nav className="flex-1 space-y-4">
          {[
            { id: 'overview', icon: <LayoutDashboard size={20} />, label: t.dash_overview },
            { id: 'analytics', icon: <BarChart3 size={20} />, label: t.dash_analytics },
            { id: 'students', icon: <Users size={20} />, label: t.dash_students },
            { id: 'settings', icon: <Settings size={20} />, label: t.dash_controls },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                activeTab === item.id 
                  ? 'bg-[#b44fff] text-white shadow-[0_10px_20px_rgba(180,79,255,0.2)]' 
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-pill)]'
              }`}
            >
              {item.icon}
              <span className="font-orbitron text-[10px] font-bold tracking-widest hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-main)] hidden lg:block">
           <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-[#00ff8820] flex items-center justify-center">
                 <ShieldCheck size={14} className="text-[#00ff88]" />
              </div>
              <span className="text-[10px] font-orbitron font-bold text-[var(--text-muted)]">{t.dash_mode_active}</span>
           </div>
           <p className="text-[9px] text-[var(--text-muted)] opacity-70 uppercase leading-relaxed font-bold">COPPA/GDPR Compliant Analytics</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pl-24 lg:pl-72 pt-12 pb-24 px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          {/* Dynamic Content Header */}
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
            <div>
               <div className="flex items-center gap-3 mb-4">
                 <span className="px-3 py-1 rounded-md bg-[#b44fff10] border border-[#b44fff30] text-[#b44fff] text-[10px] font-orbitron font-bold uppercase tracking-widest">
                   EDUCATOR DASHBOARD • {activeTab.toUpperCase()}
                 </span>
                 <div className="h-2 w-2 rounded-full bg-[#00ff88] animate-pulse" />
               </div>
               <h1 className="font-orbitron text-4xl lg:text-7xl font-black tracking-tighter uppercase mb-4 text-[var(--text-main)]">
                 {activeTab === 'overview' && t.dash_velocity}
                 {activeTab === 'analytics' && t.dash_insights}
                 {activeTab === 'students' && t.dash_roster}
                 {activeTab === 'settings' && t.dash_sys_controls}
               </h1>
               <p className="text-[var(--text-muted)] text-lg max-w-2xl font-light">
                 {activeTab === 'overview' && "Detailed performance metrics across the 7 financial pillars. Tracking comprehension and engagement."}
                 {activeTab === 'analytics' && "Granular breakdown of learning retention, session frequency, and accuracy across all mission types."}
                 {activeTab === 'students' && "Manage student profiles, grant XP bonuses, and review individual educational trajectories."}
                 {activeTab === 'settings' && "Configure privacy bounds, adjust global difficulty levels, and manage account security."}
               </p>
            </div>
            
            <button className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-main)] font-orbitron text-[10px] font-bold tracking-widest text-[var(--text-main)] hover:bg-[var(--bg-card)] transition-all">
               <Download size={16} />
               EXPORT {activeTab.toUpperCase()}
            </button>
          </div>

          {activeTab === 'overview' && (
            <>
              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                {[
                  { icon: <Award className="text-[#ffd700]" />, label: t.dash_xp, value: xp },
                  { icon: <Clock className="text-[#00f5ff]" />, label: t.dash_missions, value: totalMissions },
                  { icon: <BarChart3 className="text-[#b44fff]" />, label: t.dash_comp, value: `${Math.round(avgComprehension)}%` },
                  { icon: <Image src="/characters/Finguin_512.png" alt="Finguin" width={20} height={20} />, label: t.dash_finquoin, value: finquoin },
                ].map((m, i) => (
                  <div key={i} className="glass-card p-8 rounded-[32px] border-[var(--border-main)] hover:border-[#b44fff30] transition-all group">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--bg-pill)] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      {typeof m.icon === 'string' ? <span className="text-xl">{m.icon}</span> : m.icon}
                    </div>
                    <p className="text-[10px] font-orbitron text-[var(--text-muted)] uppercase tracking-widest mb-1 font-bold">{m.label}</p>
                    <p className="text-4xl font-orbitron font-black text-[var(--text-main)]">{m.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-12">
                  <div className="glass-card p-10 lg:p-16 rounded-[56px] border-[var(--border-main)] relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-12 opacity-[0.02] text-[var(--text-main)]">
                        <BarChart3 size={200} />
                      </div>
                      <h2 className="font-orbitron text-2xl font-black text-[var(--text-main)] mb-12 uppercase tracking-tight">{t.dash_mastery}</h2>
                      <PillarChart />
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="glass-card p-10 rounded-[40px] border-[var(--border-main)] bg-gradient-to-br from-[#b44fff]/5 to-transparent">
                      <h2 className="font-orbitron text-xl font-black text-[var(--text-main)] mb-6 uppercase tracking-tight">{t.dash_tip}</h2>
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed italic mb-8">
                        "This student shows high aptitude in the <b>Digital Economy</b> pillar but could benefit from focus on <b>Saving Goals</b>."
                      </p>
                      <button 
                        onClick={() => setIsPlanOpen(true)}
                        className="w-full py-4 rounded-xl border border-[#b44fff] text-[#b44fff] font-orbitron text-[10px] font-black uppercase tracking-widest hover:bg-[#b44fff] hover:text-white transition-all"
                      >
                        {t.dash_plan_btn}
                      </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="glass-card p-10 rounded-[40px] border-white/5">
                  <h2 className="font-orbitron text-xl font-black text-white mb-8 uppercase tracking-tight text-[#00f5ff]">Session Velocity</h2>
                  <div className="h-64 flex items-end gap-2">
                    {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                      <div key={i} className="flex-1 bg-[#00f5ff]/20 rounded-t-lg relative group">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          className="absolute bottom-0 w-full bg-[#00f5ff] rounded-t-lg shadow-[0_0_15px_rgba(0,245,255,0.3)]"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-4 text-[10px] font-orbitron text-gray-600 font-bold uppercase tracking-widest">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                  </div>
                </div>
                <div className="glass-card p-10 rounded-[40px] border-white/5">
                  <h2 className="font-orbitron text-xl font-black text-white mb-8 uppercase tracking-tight text-[#ffd700]">Accuracy Rate</h2>
                  <div className="space-y-6">
                    {['Quiz Accuracy', 'Simulation Efficiency', 'Threat Detection'].map((label, i) => (
                      <div key={i} className="space-y-3">
                        <div className="flex justify-between text-xs font-orbitron font-bold">
                          <span className="text-gray-400">{label}</span>
                          <span className="text-white">{[88, 94, 76][i]}%</span>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${[88, 94, 76][i]}%` }}
                            className="h-full bg-gradient-to-r from-[#ffd700] to-[#ffaa00]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="glass-card p-10 rounded-[40px] border-white/5">
               <table className="w-full">
                 <thead>
                    <tr className="text-left border-b border-white/5">
                      <th className="pb-6 font-orbitron text-[10px] font-bold text-gray-500 tracking-widest uppercase">Student</th>
                      <th className="pb-6 font-orbitron text-[10px] font-bold text-gray-500 tracking-widest uppercase">Rank</th>
                      <th className="pb-6 font-orbitron text-[10px] font-bold text-gray-500 tracking-widest uppercase">XP</th>
                      <th className="pb-6 font-orbitron text-[10px] font-bold text-gray-500 tracking-widest uppercase">Action</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                    {[
                      { name: 'Student 01 (You)', rank: 'Grandmaster', xp: xp, color: '#b44fff' },
                      { name: 'Demo Alpha', rank: 'Apprentice', xp: 1200, color: '#00f5ff' },
                      { name: 'Demo Beta', rank: 'Novice', xp: 450, color: '#ffd700' },
                    ].map((s, i) => (
                      <tr key={i} className="group">
                        <td className="py-6 flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-orbitron font-black text-xs" style={{ color: s.color }}>{s.name[0]}</div>
                          <span className="font-bold text-white">{s.name}</span>
                        </td>
                        <td className="py-6 font-orbitron text-[10px] text-gray-400 font-bold uppercase tracking-widest">{s.rank}</td>
                        <td className="py-6 font-orbitron font-black text-white">{s.xp}</td>
                        <td className="py-6">
                           <button className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[10px] font-orbitron font-bold hover:bg-white/10 transition-all uppercase">Reports</button>
                        </td>
                      </tr>
                    ))}
                 </tbody>
               </table>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-8">
               <div className="glass-card p-10 rounded-[40px] border-white/5 space-y-10">
                  <h2 className="font-orbitron text-xl font-black text-white uppercase tracking-tight">Security & Privacy</h2>
                  <div className="space-y-8">
                     {[
                       { label: 'COPPA Protected Mode', desc: 'Ensures no PII is transmitted to external servers.', active: true },
                       { label: 'Blockchain Sync', desc: 'Allow student to mint badges on Devnet.', active: true },
                       { label: 'Global Leaderboards', desc: 'Show student rank in the public academy hall.', active: false }
                     ].map((s, i) => (
                        <div key={i} className="flex items-center justify-between">
                           <div>
                              <p className="font-bold text-white uppercase text-sm mb-1">{s.label}</p>
                              <p className="text-xs text-gray-600">{s.desc}</p>
                           </div>
                           <div className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all ${s.active ? 'bg-[#b44fff]' : 'bg-white/10'}`}>
                              <div className={`w-4 h-4 rounded-full bg-white shadow-sm ${s.active ? 'ml-6' : 'ml-0'}`} />
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          )}
        </div>
      </main>

      <LearningPlanModal 
        isOpen={isPlanOpen}
        onClose={() => setIsPlanOpen(false)}
      />
    </div>
  );
}
