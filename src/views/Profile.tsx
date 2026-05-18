import { motion } from 'motion/react';
import { User, Trophy, Camera, Recycle, Leaf, Star, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Profile() {
  const { earthScore, ecoPoints, scannedItemsCount } = useStore();

  const badges = [
    { title: 'Waste Ninja', emoji: '🥷', color: 'bg-indigo-100' },
    { title: 'AQI Checker', emoji: '🌬️', color: 'bg-sky-100' },
    { title: 'Earth Saver', emoji: '🌍', color: 'bg-emerald-100' },
    { title: 'Diet Pro', emoji: '🍎', color: 'bg-rose-100' },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <div className="w-32 h-32 bg-emerald-600 rounded-[3rem] shadow-xl flex items-center justify-center text-white text-5xl">
            👤
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-400 rounded-full border-4 border-emerald-50 flex items-center justify-center text-white">
            <Star size={20} fill="currentColor" />
          </div>
        </div>
        <h2 className="mt-6 text-2xl font-black text-gray-900 tracking-tight">Eco Guardian</h2>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Level 14 • Earth Protector</p>
      </div>

      {/* Stats Card */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-emerald-50 space-y-6">
        <div className="grid grid-cols-2 gap-8">
          <div className="text-center">
            <p className="text-3xl font-black text-emerald-600">{ecoPoints}</p>
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-tighter">EcoPoints</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-emerald-600">{scannedItemsCount}</p>
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-tighter">Items Scanned</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-end px-1">
            <span className="text-[10px] font-black uppercase text-gray-900">Earth Score Progress</span>
            <span className="text-sm font-black text-emerald-600">{earthScore}/1000</span>
          </div>
          <div className="h-4 bg-emerald-50 rounded-full overflow-hidden p-1 shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(earthScore / 1000) * 100}%` }}
              className="h-full bg-emerald-500 rounded-full shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <section>
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Badges Earned (8)</h3>
          <button className="text-xs font-bold text-emerald-600">View Gallery</button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className={`aspect-square ${badge.color} rounded-[1.5rem] flex items-center justify-center text-3xl shadow-sm border border-white`}
            >
              {badge.emoji}
            </motion.div>
          ))}
        </div>
      </section>

      {/* List Actions */}
      <section className="bg-white rounded-[2rem] border border-emerald-50 divide-y divide-emerald-50 overflow-hidden shadow-sm">
        {[
          { icon: Trophy, label: 'Achievements', color: 'text-amber-500' },
          { icon: Camera, label: 'Scan History', color: 'text-indigo-500' },
          { icon: Leaf, label: 'Impact Report', color: 'text-emerald-500' },
        ].map((item) => (
          <button key={item.label} className="w-full p-5 flex items-center gap-4 hover:bg-emerald-50 transition-colors group">
            <div className={`p-2 rounded-xl bg-gray-50 group-hover:bg-white transition-colors ${item.color}`}>
              <item.icon size={20} />
            </div>
            <span className="font-black text-sm text-gray-700 flex-1 text-left">{item.label}</span>
            <ChevronRight size={18} className="text-gray-300" />
          </button>
        ))}
      </section>
    </div>
  );
}
