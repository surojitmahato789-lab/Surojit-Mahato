import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Globe, Trophy } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

const cards = [
  {
    title: 'TrashLens',
    description: 'Scan waste for AI upcycling ideas',
    emoji: '📷',
    to: '/trashlens',
    bg: 'bg-indigo-500',
    tag: 'AI Scanner',
    tagBg: 'bg-white/20'
  },
  {
    title: 'BreathSafe',
    description: 'Check worldwide air quality index',
    emoji: '🌬️',
    to: '/breathsafe',
    bg: 'bg-sky-400',
    tag: 'Live Data',
    tagBg: 'bg-white/20'
  },
  {
    title: 'Thermal Map',
    description: 'Real-time global heat & climate mapping',
    emoji: '🌡️',
    to: '/pollution',
    bg: 'bg-orange-500',
    tag: 'Live Heatmap',
    tagBg: 'bg-white/20'
  },
  {
    title: 'Eco-Activities',
    description: 'Personalized safety & exercise guidance',
    emoji: '🏃‍♂️',
    to: '/activities',
    bg: 'bg-emerald-600',
    tag: 'Safety AI',
    tagBg: 'bg-white/20'
  },
  {
    title: 'Diet Advisor',
    description: 'Pollution-fighting superfoods',
    emoji: '🥗',
    to: '/diet',
    bg: 'bg-rose-400',
    tag: 'Dietary AI',
    tagBg: 'bg-white/20'
  },
  {
    title: 'Composition',
    description: 'Gas and mineral level tracking',
    emoji: '🌌',
    to: '/atmosphere',
    bg: 'bg-violet-600',
    tag: 'Atmosphere',
    tagBg: 'bg-white/20'
  },
  {
    title: 'EcoSwap',
    description: 'Giveaway or trade reusable items',
    emoji: '♻️',
    to: '/ecoswap',
    bg: 'bg-emerald-500',
    tag: 'Trade',
    tagBg: 'bg-white/20'
  },
  {
    title: 'Crisis Center',
    description: 'Monitor global environmental emergencies',
    emoji: '🚨',
    to: '/crisis',
    bg: 'bg-rose-500',
    tag: 'Global',
    tagBg: 'bg-white/20'
  },
  {
    title: 'Profile',
    description: '8 Badges Earned • Level 14',
    emoji: '🏆',
    to: '/profile',
    bg: 'bg-amber-400',
    tag: 'Rank: Guardian',
    tagBg: 'bg-white/20'
  }
];

export default function Dashboard() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* App Header */}
      <div className="px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center text-white italic font-black text-2xl shadow-lg shadow-emerald-200/50">
            E
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-tighter text-slate-800">EcoLens</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-0.5">Environmental Guardian</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 flex items-center gap-2">
            <Trophy size={14} className="text-amber-500" />
            <span className="text-sm font-black text-slate-800 tracking-tight">{useStore.getState().earthScore}</span>
          </div>
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mr-1">Earth Score</p>
        </div>
      </div>

      <div className="p-6 grid grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to={card.to}
              className={cn(
                "block h-48 sm:h-56 p-5 text-white shadow-lg flex flex-col justify-between rounded-[2rem] transition-all",
                card.bg
              )}
            >
              <div className="flex justify-between items-start">
                <span className="text-4xl">{card.emoji}</span>
                <span className={cn("px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest", card.tagBg)}>
                  {card.tag}
                </span>
              </div>
              <div>
                <h2 className="text-lg font-black leading-tight mb-1">{card.title}</h2>
                <p className="text-[10px] opacity-80 leading-snug font-medium">{card.description}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}


