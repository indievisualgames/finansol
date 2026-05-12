'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Zap, X } from 'lucide-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { setVisible } = useWalletModal();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-card max-w-sm w-full p-10 rounded-[40px] border-white/10 text-center relative overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Decorative top bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#b44fff] to-[#00f5ff]" />
            
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-gray-600 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <div className="w-20 h-20 rounded-3xl bg-[#b44fff10] border border-[#b44fff20] flex items-center justify-center mx-auto mb-8">
              <ShieldAlert size={40} className="text-[#b44fff]" />
            </div>

            <h3 className="font-orbitron text-2xl font-black text-white mb-4 uppercase tracking-tighter">Access Denied</h3>
            <p className="text-sm text-gray-500 mb-10 leading-relaxed font-light">
              Authentication is required to synchronize with academy protocols. Please connect your wallet to continue.
            </p>

            <button 
              onClick={() => {
                onClose();
                setVisible(true);
              }}
              className="btn-cyber w-full py-5 rounded-2xl text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-3"
            >
              <Zap size={16} />
              CONNECT NOW
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
