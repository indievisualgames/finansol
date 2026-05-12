export interface MissionConfig {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: 1 | 2 | 3;
  xpReward: number;
  timeLimit: number; // seconds
  badgeId: string;
  badgeName: string;
  sceneKey: string;
  bgImage: string;
  accentColor: string;
  maxScore: number;
  pillar: string;
  available: boolean;
  comingSoon?: boolean;
}

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    slug: 'marketplace',
    title: 'NFT Detective',
    subtitle: 'Spot the Fake NFTs',
    description:
      'A shady marketplace is flooded with counterfeit NFTs. Use your detective skills to identify fakes before time runs out!',
    difficulty: 1,
    xpReward: 150,
    timeLimit: 45,
    badgeId: 'nft-detective',
    badgeName: 'NFT Detective',
    sceneKey: 'MarketplaceScene',
    bgImage: '/missions/marketplace-bg.png',
    accentColor: '#b44fff',
    maxScore: 300,
    pillar: 'Digital Economy',
    available: true,
  },
  {
    id: 2,
    slug: 'phishing',
    title: 'Phish Fighter',
    subtitle: 'Detect Phishing Attacks',
    description:
      'Scammers are sending suspicious wallet links. Sort them into SAFE or SCAM before they steal crypto from innocent users!',
    difficulty: 2,
    xpReward: 200,
    timeLimit: 60,
    badgeId: 'phish-fighter',
    badgeName: 'Phish Fighter',
    sceneKey: 'PhishingScene',
    bgImage: '/missions/phish-fighter.png',
    accentColor: '#00f5ff',
    maxScore: 200,
    pillar: 'Digital Economy',
    available: true,
  },
  {
    id: 3,
    slug: 'quiz',
    title: 'Quiz Master',
    subtitle: 'Crypto Safety Sprint',
    description:
      'Put your blockchain knowledge to the test. Answer 5 rapid-fire crypto safety questions before the clock runs out!',
    difficulty: 2,
    xpReward: 250,
    timeLimit: 30,
    badgeId: 'quiz-master',
    badgeName: 'Quiz Master',
    sceneKey: 'QuizScene',
    bgImage: '/missions/quiz-master.png',
    accentColor: '#ff2d78',
    maxScore: 250,
    pillar: 'Digital Economy',
    available: true,
    comingSoon: false,
  },
  {
    id: 4,
    slug: 'barter-era',
    title: 'The Barter Era',
    subtitle: 'The First Economy',
    description:
      'Travel back in time with Havi! You have a bag of apples, but you need grain for bread. Trade your way through the ancient market to find the perfect swap!',
    difficulty: 1,
    xpReward: 200,
    timeLimit: 60,
    badgeId: 'barter-master',
    badgeName: 'Barter Master',
    sceneKey: 'BarterScene',
    bgImage: '/missions/barter-era.png',
    accentColor: '#f59e0b', // Havi's Gold
    maxScore: 300,
    pillar: 'Understanding Money',
    available: true,
  },
  {
    id: 5,
    slug: 'career-baker',
    title: "Baker's Apprentice",
    subtitle: 'The Skill-Earning Path',
    description:
      'Join Jack in the bakery! Use your math and memory skills to fill orders correctly. The more skills you show, the more Finquoin you earn!',
    difficulty: 2,
    xpReward: 250,
    timeLimit: 45,
    badgeId: 'master-baker',
    badgeName: 'Master Baker',
    sceneKey: 'CareerScene',
    bgImage: '/missions/baker-apprentice.png',
    accentColor: '#3b82f6', // Jack's Blue
    maxScore: 500,
    pillar: 'Earning Money',
    available: true,
  },
  {
    id: 6,
    slug: 'need-vs-want',
    title: 'Need vs. Want',
    subtitle: 'Prioritization Protocol',
    description:
      "Join Lisa in the Sorting Lab! Essential items and luxury wants are falling fast. Can you catch what's necessary and pop the rest to save your budget?",
    difficulty: 2,
    xpReward: 300,
    timeLimit: 60,
    badgeId: 'wise-spender',
    badgeName: 'Wise Spender',
    sceneKey: 'SpendingScene',
    bgImage: '/missions/spending-wisely.png',
    accentColor: '#ec4899', // Lisa's Pink
    maxScore: 600,
    pillar: 'Spending Wisely',
    available: true,
  },
  {
    id: 7,
    slug: 'digital-digitizer',
    title: 'The Digitizer',
    subtitle: 'From Gold to Code',
    description:
      "Zoe's laboratory needs your help! Convert ancient heavy coins and gold bars into ultra-fast digital currency. Watch out for 'Bug' blocks that can slow down the sync!",
    difficulty: 3,
    xpReward: 350,
    timeLimit: 60,
    badgeId: 'digital-alchemist',
    badgeName: 'Digital Alchemist',
    sceneKey: 'DigitizerScene',
    bgImage: '/missions/digitizer.png',
    accentColor: '#8b5cf6', // Zoe's Purple
    maxScore: 600,
    pillar: 'Digital Economy',
    available: true,
  },
  {
    id: 8,
    slug: 'blockchain-chain',
    title: 'Chain of Trust',
    subtitle: 'Building the Blocks',
    description:
      "The network is under attack! Secure the data by stacking transactions into blocks and locking them with the 'Chain Key'. Can you build an unbreakable record of truth?",
    difficulty: 3,
    xpReward: 450,
    timeLimit: 60,
    badgeId: 'blockchain-architect',
    badgeName: 'Blockchain Architect',
    sceneKey: 'BlockchainScene',
    bgImage: '/missions/blockchain.png',
    accentColor: '#00f5ff', // Cyber Cyan
    maxScore: 800,
    pillar: 'Digital Economy',
    available: true,
  },
];

export const BADGE_METADATA: Record<
  string,
  { name: string; description: string; image: string }
> = {
  'nft-detective': {
    name: 'NFT Detective',
    description:
      'Awarded for successfully identifying 3 fake NFTs in the Solana marketplace mission.',
    image: '/badges/nft-detective.png',
  },
  'phish-fighter': {
    name: 'Phish Fighter',
    description:
      'Awarded for successfully detecting all phishing wallet attacks in the Phish Fighter mission.',
    image: '/badges/phish-fighter.png',
  },
  'quiz-master': {
    name: 'Quiz Master',
    description:
      'Awarded for scoring 100% in the Crypto Safety Sprint mission.',
    image: '/badges/quiz-master.png',
  },
  'barter-master': {
    name: 'Barter Master',
    description:
      'Awarded for successfully completing the ancient trade circuit without losing any value.',
    image: '/badges/barter-master.png',
  },
  'master-baker': {
    name: 'Master Baker',
    description:
      'Awarded for perfect efficiency in the Baker career simulation.',
    image: '/badges/master-baker.png',
  },
  'wise-spender': {
    name: 'Wise Spender',
    description:
      'Awarded for perfect prioritization of Needs over Wants.',
    image: '/badges/wise-spender.png',
  },
  'digital-alchemist': {
    name: 'Digital Alchemist',
    description:
      'Awarded for successfully digitizing physical assets without security leaks.',
    image: '/badges/digital-alchemist.png',
  },
  'blockchain-architect': {
    name: 'Blockchain Architect',
    description:
      'Awarded for building a secure, immutable chain of transactions.',
    image: '/badges/blockchain-architect.png',
  },
};
