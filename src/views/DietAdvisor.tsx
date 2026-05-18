import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Utensils, Coffee, Apple, ShieldPlus, Loader2, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import axios from 'axios';
import { cn } from '../lib/utils';

interface Suggestion {
  name: string;
  reason: string;
  category: 'food' | 'drink';
}

export default function DietAdvisor() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { location, cachedAdvisorData, setCachedAdvisorData } = useStore();

  useEffect(() => {
    if (location) {
      // Check cache first
      const name = location.name;
      const aqi = location.aqi || 75;
      const temp = location.temp || 24;

      if (cachedAdvisorData && 
          cachedAdvisorData.locationName === name && 
          cachedAdvisorData.aqi === aqi && 
          cachedAdvisorData.temp === temp &&
          Date.now() - cachedAdvisorData.timestamp < 3600000 // 1 hour cache
      ) {
        setSuggestions(cachedAdvisorData.data.suggestions);
        return;
      }

      fetchAdvice(name, aqi, temp);
    }
  }, [location?.name, location?.aqi, location?.temp]);

  const fetchAdvice = async (name: string, aqi: number, temp: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const aqiValue = `AQI is ${aqi}`;
      const weatherValue = `temperature is ${temp}°C`;
      
      const res = await axios.post('/api/gemini/diet-advisor', {
        aqi: aqiValue,
        weather: weatherValue,
        location: name
      });
      
      if (res.data && res.data.suggestions && res.data.suggestions.length > 0) {
        setSuggestions(res.data.suggestions);
        setCachedAdvisorData(res.data, { name, aqi, temp });
      } else {
        throw new Error('No suggestions returned');
      }
    } catch (e: any) {
      console.error('Failed to fetch diet advice:', e);
      const msg = e.response?.data?.error || 'Failed to load expert suggestions. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const foodSuggestions = suggestions.filter(s => s.category === 'food');
  const drinkSuggestions = suggestions.filter(s => s.category === 'drink');

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="text-center">
        <h2 className="text-xl font-black text-gray-900 tracking-tight">Eco-Health Advisor 🍎</h2>
        <p className="text-xs text-gray-500 font-medium px-4">AI suggested diet for current environmental conditions</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="animate-spin text-emerald-600" size={40} />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Consulting Expert AI...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl text-center space-y-4">
          <p className="text-sm font-bold text-rose-600">{error}</p>
          <button 
            onClick={() => location && fetchAdvice(location.name, location.aqi || 75, location.temp || 24)}
            className="px-6 py-2 bg-rose-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest"
          >
            Retry
          </button>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="bg-emerald-600 p-6 rounded-3xl text-white shadow-xl shadow-emerald-100 flex items-center justify-between overflow-hidden relative">
             <div className="relative z-10">
               <h3 className="text-lg font-black mb-1">Eco-Intelligence</h3>
               <p className="text-[10px] opacity-90 leading-tight">Personalized guidance for {location?.name} conditions.</p>
             </div>
             <Sparkles size={48} className="absolute -right-4 -top-4 opacity-20 rotate-12" />
             <div className="bg-white/20 p-3 rounded-2xl relative z-10 shrink-0">
               <ShieldPlus size={32} />
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Apple className="text-amber-500" size={20} />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Super Foods</h3>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {foodSuggestions.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center bg-amber-50 text-amber-600">
                      <Apple size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-sm text-slate-800 mb-0.5">{item.name}</h4>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed">{item.reason}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Coffee className="text-blue-500" size={20} />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Hydration & Drinks</h3>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {drinkSuggestions.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center bg-blue-50 text-blue-600">
                      <Coffee size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-sm text-slate-800 mb-0.5">{item.name}</h4>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed">{item.reason}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </div>
  );
}
