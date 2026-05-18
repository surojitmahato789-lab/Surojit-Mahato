import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, Search, PlusCircle, Package, Recycle, Heart } from 'lucide-react';
import { cn } from '../lib/utils';

const initialItems = [
  { id: 1, title: 'Glass Jars (set of 6)', category: 'Glass', user: 'EcoAria', points: 50, type: 'Giveaway' },
  { id: 2, title: 'Cotton Textile Scraps', category: 'Textiles', user: 'GreenSam', points: 30, type: 'Trade' },
  { id: 3, title: 'Old Circuit Boards', category: 'E-Waste', user: 'TechRecycler', points: 100, type: 'Trade' },
];

export default function EcoSwap() {
  const [items] = useState(initialItems);

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-black text-gray-900 tracking-tight">EcoSwap Marketplace ♻️</h2>
        <p className="text-xs text-gray-500 font-medium">Trade or giveaway reusable materials</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search materials (glass, metal...)"
          className="w-full bg-white border border-emerald-100 p-4 pl-12 rounded-2xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['All', 'Glass', 'Textiles', 'E-Waste', 'Organic'].map((cat) => (
          <button key={cat} className="px-4 py-2 bg-white border border-emerald-50 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap text-gray-400 hover:text-emerald-600 hover:border-emerald-200">
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-[2rem] border border-emerald-50 shadow-sm flex items-center gap-4"
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
              <Package size={28} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  "text-[8px] font-black uppercase px-2 py-0.5 rounded-full",
                  item.type === 'Giveaway' ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
                )}>{item.type}</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">{item.category}</span>
              </div>
              <h3 className="text-sm font-black text-gray-900">{item.title}</h3>
              <p className="text-[10px] text-gray-400 font-medium">by {item.user}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-black text-emerald-600">{item.points}</div>
              <div className="text-[8px] font-bold uppercase text-gray-400">Points</div>
            </div>
          </motion.div>
        ))}
      </div>

      <button className="fixed bottom-32 right-6 bg-emerald-600 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center active:scale-95 transition-transform">
        <PlusCircle size={32} />
      </button>
    </div>
  );
}
