'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings as SettingsIcon, X, Globe, Eye, Volume2, Shield } from 'lucide-react';
import { Language, TRANSLATIONS } from '@/lib/translations';

interface SettingsProps {
  currentLang: Language;
  onLangChange: (lang: Language) => void;
  isDyslexic: boolean;
  onDyslexiaToggle: () => void;
}

export default function Settings({ currentLang, onLangChange, isDyslexic, onDyslexiaToggle }: SettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = TRANSLATIONS[currentLang];

  return (
    <>
      <motion.button
        whileHover={{ rotate: 90, scale: 1.05 }}
        onClick={() => setIsOpen(true)}
        className="h-10 lg:h-14 w-10 lg:w-14 flex items-center justify-center rounded-xl lg:rounded-2xl bg-white/5 border border-white/10 text-gray-500 hover:text-[#b44fff] hover:border-[#b44fff50] transition-all"
      >
        <SettingsIcon size={20} className="lg:w-6 lg:h-6" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-2xl"
            />
            
            <div className="relative flex items-center gap-8 max-w-[95vw]">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-lg bg-[var(--bg-card)] border border-[var(--border-main)] rounded-[40px] p-10 md:p-12 shadow-2xl overflow-hidden transition-colors duration-500"
              >
                {/* Decorative BG */}
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] text-[#b44fff]">
                  <SettingsIcon size={200} />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-12">
                    <h3 className="font-orbitron text-3xl font-black text-[var(--text-main)] uppercase tracking-tight">SETTINGS</h3>
                  </div>

                  <div className="space-y-10">
                    {/* Language Selection */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <Globe size={18} className="text-[#b44fff]" />
                        <span className="font-orbitron text-xs font-bold text-[var(--text-muted)] tracking-widest">{t.settings_language}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(['en', 'es', 'hi', 'zh', 'ar', 'fr', 'pt', 'ja'] as Language[]).map((lang) => (
                          <button
                            key={lang}
                            onClick={() => {
                              onLangChange(lang);
                              if (lang === 'ar') document.body.dir = 'rtl';
                              else document.body.dir = 'ltr';
                            }}
                            className={`py-3 rounded-xl font-orbitron text-[10px] font-black tracking-widest transition-all ${
                              currentLang === lang 
                                ? 'bg-[#b44fff] text-white shadow-lg' 
                                : 'bg-[var(--bg-pill)] text-[var(--text-muted)] border border-[var(--border-main)] hover:bg-[var(--bg-card)]'
                            }`}
                          >
                            {lang.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Accessibility */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <Eye size={18} className="text-[#00f5ff]" />
                        <span className="font-orbitron text-xs font-bold text-[var(--text-muted)] tracking-widest">{t.settings_accessibility}</span>
                      </div>
                      <div className="flex items-center justify-between p-6 rounded-2xl bg-[var(--bg-pill)] border border-[var(--border-main)]">
                        <span className="text-sm font-medium text-[var(--text-main)]">{t.settings_dyslexia}</span>
                        <button
                          onClick={onDyslexiaToggle}
                          className={`w-14 h-8 rounded-full transition-all relative ${
                            isDyslexic ? 'bg-[#00f5ff]' : 'bg-white/10'
                          }`}
                        >
                          <motion.div
                            animate={{ x: isDyslexic ? 26 : 4 }}
                            className="absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm"
                          />
                        </button>
                      </div>
                    </div>

                    {/* Other Settings (Placeholders) */}
                    <div className="space-y-6 opacity-40 grayscale pointer-events-none">
                      <div className="flex items-center gap-3">
                        <Volume2 size={18} />
                        <span className="font-orbitron text-xs font-bold text-[var(--text-muted)] tracking-widest">AUDIO</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Shield size={18} />
                        <span className="font-orbitron text-xs font-bold text-[var(--text-muted)] tracking-widest">SAFETY</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 flex flex-col items-center gap-8 pt-8 border-t border-white/5">
                    <button
                      onClick={() => setIsOpen(false)}
                      className="w-full py-4 lg:py-5 rounded-2xl bg-[#b44fff] text-white font-orbitron font-black tracking-widest hover:shadow-[0_0_30px_rgba(180,79,255,0.4)] transition-all uppercase"
                    >
                      DONE
                    </button>
                    <p className="text-[10px] font-orbitron text-[var(--text-muted)] tracking-[0.4em] uppercase font-bold">Finans Academy v2.0.4</p>
                  </div>
                </div>
              </motion.div>

              {/* External Floating Close Button */}
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(false)}
                className="hidden md:flex w-16 h-16 rounded-2xl bg-white/5 border border-white/10 items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all shadow-2xl"
              >
                <X size={32} />
              </motion.button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
