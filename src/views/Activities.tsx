import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, AlertTriangle, Loader2, CheckCircle2, XCircle, Info, MapPin } from 'lucide-react';
import { useStore } from '../store/useStore';
import axios from 'axios';
import { cn } from '../lib/utils';

interface ActivitiesData {
  do: string[];
  dont: string[];
}

export default function Activities() {
  const [activities, setActivities] = useState<ActivitiesData | null>(null);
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
        setActivities(cachedAdvisorData.data.activities);
        return;
      }

      fetchActivities(name, aqi, temp);
    }
  }, [location?.name, location?.aqi, location?.temp]);

  const fetchActivities = async (name: string, aqi: number, temp: number) => {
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
      
      if (res.data && res.data.activities) {
        setActivities(res.data.activities);
        setCachedAdvisorData(res.data, { name, aqi, temp });
      } else {
        throw new Error('No activity data returned');
      }
    } catch (e: any) {
      console.error('Failed to fetch activity advice:', e);
      const msg = e.response?.data?.error || 'Failed to load activity guidance. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24 min-h-screen bg-slate-50">
      <div className="text-center pt-4">
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Eco-Activity Planner 🏃‍♂️</h2>
        <p className="text-xs text-slate-500 font-bold px-8 mt-1">Smart activity guidance based on localized environmental data</p>
      </div>

      <div className="bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
          <MapPin size={24} />
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Monitoring</p>
          <h3 className="text-sm font-black text-slate-800">{location?.name || 'Local Area'}</h3>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="animate-spin text-emerald-600" size={40} />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Analyzing Environment...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-100 p-8 rounded-[2.5rem] text-center space-y-4">
          <AlertTriangle className="mx-auto text-rose-500" size={32} />
          <p className="text-sm font-bold text-rose-600">{error}</p>
          <button 
            onClick={() => location && fetchActivities(location.name, location.aqi || 75, location.temp || 24)}
            className="px-8 py-3 bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-100"
          >
            Retry
          </button>
        </div>
      ) : activities ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Header Card */}
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <span className="bg-emerald-500 text-[8px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-3 inline-block">
                Guardian Status: Active
              </span>
              <h3 className="text-2xl font-black mb-1">Safety First</h3>
              <p className="text-xs opacity-70 font-medium">Environmental metrics processed for optimal health outcomes.</p>
            </div>
            <Sparkles size={120} className="absolute -right-10 -bottom-10 opacity-10 rotate-12" />
          </div>

          {/* Recommended Section */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 px-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Highly Recommended</h4>
             </div>
             <div className="grid grid-cols-1 gap-3">
                {activities.do.map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-4 rounded-[1.75rem] border border-slate-100 shadow-sm flex items-center gap-4 group"
                  >
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                      <Sparkles size={18} />
                    </div>
                    <p className="text-xs font-bold text-slate-700">{item}</p>
                  </motion.div>
                ))}
             </div>
          </div>

          {/* Avoid Section */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 px-2">
                <XCircle size={16} className="text-rose-500" />
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Risky Activities</h4>
             </div>
             <div className="grid grid-cols-1 gap-3">
                {activities.dont.map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-rose-50/50 p-4 rounded-[1.75rem] border border-rose-100/50 flex items-center gap-4 group"
                  >
                    <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">
                      <AlertTriangle size={18} />
                    </div>
                    <p className="text-xs font-black text-rose-900/70">{item}</p>
                  </motion.div>
                ))}
             </div>
          </div>

          <div className="bg-blue-50/50 border border-blue-100/50 p-6 rounded-[2rem] flex gap-4">
             <Info className="text-blue-500 shrink-0" size={20} />
             <p className="text-[10px] font-bold text-blue-600/80 leading-relaxed">
               Recommendations are powered by real-time sensor data and AI analysis. Always consult a medical professional for personal health concerns.
             </p>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
