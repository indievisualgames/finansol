export interface Character {
  id: string;
  name: string;
  role: string;
  pillar: string;
  origin: string;
  bio: string;
  avatar: string;
  color: string;
  greeting: string;
}

export const CHARACTERS: Character[] = [
  {
    id: 'jack',
    name: 'Jack',
    role: 'Career Mentor',
    pillar: 'Earning Money',
    origin: 'USA',
    bio: 'An energetic young professional who helps you discover your dream career and understand why skills matter.',
    avatar: '/characters/Jack.png',
    color: '#3b82f6',
    greeting: "Hey there, Future Star! Ready to find out how your skills can change the world?",
  },
  {
    id: 'lisa',
    name: 'Lisa',
    role: 'Finance Mentor',
    pillar: 'Budgeting & Investing',
    origin: 'African-American',
    bio: 'A brilliant strategist who makes complex budgeting feel like a fun puzzle to solve.',
    avatar: '/characters/Lisa.png',
    color: '#ec4899',
    greeting: "Strategic thinking starts today. Let's build your financial roadmap together!",
  },
  {
    id: 'havi',
    name: 'Havi',
    role: 'Young Explorer',
    pillar: 'Understanding Money',
    origin: 'Indian',
    bio: 'A curious traveler who knows everything about how money worked in the past and how it will work in the future.',
    avatar: '/characters/Havi.png',
    color: '#f59e0b',
    greeting: "Namaste! Come with me on a journey through time to see how money was born.",
  },
  {
    id: 'mary',
    name: 'Mary',
    role: 'Entrepreneur',
    pillar: 'Earning & Selling',
    origin: 'Hispanic',
    bio: 'A creative business owner who shows you how to turn your ideas into a successful marketplace.',
    avatar: '/characters/Mary.png',
    color: '#ef4444',
    greeting: "¡Hola! Do you have a great idea? Let's turn it into a thriving business!",
  },
  {
    id: 'ethan',
    name: 'Ethan',
    role: 'Risk Analyst',
    pillar: 'Investing Basics',
    origin: 'Caucasian',
    bio: 'A calm and thoughtful analyst who teaches you how to balance risks and rewards in the Growth Garden.',
    avatar: '/characters/Ethan.png',
    color: '#10b981',
    greeting: "Hello. Let's look at the numbers and grow your future, one seed at a time.",
  },
  {
    id: 'zoe',
    name: 'Zoe',
    role: 'Tech Innovator',
    pillar: 'Digital Economy',
    origin: 'Asian-American',
    bio: 'A tech genius who simplifies the complex world of digital wallets and the blockchain.',
    avatar: '/characters/Zoe.png',
    color: '#8b5cf6',
    greeting: "Ready to go digital? The future of the economy is built on code, and I'll show you how!",
  },
  {
    id: 'wei',
    name: 'Wei',
    role: 'Banking Guide',
    pillar: 'Savings & Banking',
    origin: 'Chinese',
    bio: 'A wise and reliable guide who teaches you the safety and power of banking and saving.',
    avatar: '/characters/Wei.png',
    color: '#06b6d4',
    greeting: "Welcome. Safety and patience are the keys to a strong financial foundation.",
  },
];
