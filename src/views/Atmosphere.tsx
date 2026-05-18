import { motion } from 'motion/react';
import { Cloud, Wind, Thermometer, Droplets } from 'lucide-react';

export default function Atmosphere() {
  const gases = [
    { name: 'Nitrogen', value: '78.08%', color: 'bg-blue-400' },
    { name: 'Oxygen', value: '20.95%', color: 'bg-emerald-400' },
    { name: 'Argon', value: '0.93%', color: 'bg-violet-400' },
    { name: 'Carbon Dioxide', value: '0.04%', color: 'bg-rose-400' },
    { name: 'Neon', value: '0.0018%', color: 'bg-orange-400' },
    { name: 'Helium', value: '0.0005%', color: 'bg-amber-400' },
  ];

  return (
    <div className="p-6 space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Atmospheric Composition 🌌</h2>
        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Real-time Gas & Mineral Analytics</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {gases.map((gas, i) => (
          <motion.div
            key={gas.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-[2rem] shadow-sm border border-emerald-100 flex flex-col items-center gap-2"
          >
            <div className={`w-12 h-12 ${gas.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
              <Cloud size={24} />
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black uppercase text-gray-400 tracking-tighter">{gas.name}</p>
              <p className="text-lg font-black text-slate-900">{gas.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-emerald-600 p-6 rounded-[2rem] text-white space-y-4 shadow-xl">
        <div className="flex items-center gap-3">
          <Wind size={24} className="text-emerald-200" />
          <h3 className="text-lg font-black">Air Dynamics</h3>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase opacity-70">Humidity</p>
            <div className="flex items-center gap-1 text-xl font-black">
              <Droplets size={16} /> 42%
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase opacity-70">Pressure</p>
            <div className="flex items-center gap-1 text-xl font-black">
              <Thermometer size={16} /> 1013 hPa
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
