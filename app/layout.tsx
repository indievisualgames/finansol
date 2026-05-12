import type { Metadata } from 'next';
import { Orbitron, Inter } from 'next/font/google';
import './globals.css';
import '@solana/wallet-adapter-react-ui/styles.css';
import Providers from './providers';
import NavBar from '@/components/NavBar';

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://finans.vercel.app'),
  title: 'Finans — Play. Learn. Earn.',
  description:
    'A Web3 mini-game platform where players complete blockchain missions, earn XP tokens, and mint NFT achievement badges on Solana Devnet.',
  keywords: ['Finans', 'Solana', 'Web3', 'NFT', 'blockchain', 'game', 'learn', 'earn', 'Phaser'],
  openGraph: {
    title: 'Finans',
    description: 'Play blockchain mini-games. Earn real NFT badges on Solana.',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Finans',
    description: 'Play blockchain mini-games. Earn real NFT badges on Solana.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${orbitron.variable} ${inter.variable}`}>
      <body className="min-h-screen antialiased bg-[var(--bg-main)]">
        <Providers>
          <NavBar />
          <main className="pt-16 bg-[var(--bg-main)] min-h-screen transition-colors duration-500">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
