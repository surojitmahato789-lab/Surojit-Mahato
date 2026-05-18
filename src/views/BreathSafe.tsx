import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, MapPin, Wind, Sun, CloudRain, Thermometer, ShieldCheck, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

interface WeatherData {
  temp: number;
  aqi: number;
  condition: string;
  location: string;
}

export default function BreathSafe() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { location, setLocation, addActivity } = useStore();

  useEffect(() => {
    if (location) {
      fetchWeather(location.lat, location.lon, location.name);
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);
    try {
      // OSM Geocoding
      const geoRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`);
      if (geoRes.data.length > 0) {
        const { lat, lon, display_name } = geoRes.data[0];
        const name = display_name.split(',')[0];
        setLocation({ name, lat: parseFloat(lat), lon: parseFloat(lon) });
        await fetchWeather(parseFloat(lat), parseFloat(lon), name);
        
        addActivity({
          type: 'check',
          title: `Checked AQI in ${name}`,
          description: `Real-time air quality monitored.`,
          points: 5
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWeather = async (lat: number, lon: number, name: string) => {
    setIsLoading(true);
    try {
      // Open-Meteo for weather + AQI
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&hourly=temperature_2m`;
      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi`;
      
      const [wRes, aRes] = await Promise.all([axios.get(weatherUrl), axios.get(aqiUrl)]);
      
      setWeather({
        temp: wRes.data.current.temperature_2m,
        aqi: aRes.data.current.us_aqi,
        condition: getConditionText(wRes.data.current.weather_code),
        location: name
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getConditionText = (code: number) => {
    if (code === 0) return 'Clear Sky';
    if (code <= 3) return 'Partly Cloudy';
    if (code >= 95) return 'Stormy';
    if (code >= 51) return 'Rainy';
    return 'Cloudy';
  };

  const getAQIInfo = (aqi: number) => {
    if (aqi <= 50) return { label: 'Good', color: 'text-green-500', bg: 'bg-green-50', icon: ShieldCheck, desc: 'Air is clean. Perfect for outdoor activities!' };
    if (aqi <= 100) return { label: 'Moderate', color: 'text-amber-500', bg: 'bg-amber-50', icon: Wind, desc: 'Acceptable quality. Sensitive groups should limit exertion.' };
    return { label: 'Unhealthy', color: 'text-red-500', bg: 'bg-red-50', icon: AlertTriangle, desc: 'Health alert. Everyone should limit outdoor time.' };
  };

  return (
    <div className="p-4 space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-black text-gray-900 tracking-tight">BreathSafe Monitoring 🌬️</h2>
        <p className="text-xs text-gray-500 font-medium tracking-tight">Local air quality & health advisories</p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city (e.g. London, Mumbai)..."
          className="w-full bg-white border border-gray-100 p-4 pl-12 rounded-2xl shadow-sm font-medium text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
        />
        {isLoading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <RefreshCw size={18} className="text-gray-400" />
            </motion.div>
          </div>
        )}
      </form>

      {weather && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          {/* Main Weather Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-green-50 rounded-full blur-3xl opacity-50" />
            
            <div className="flex justify-between items-start mb-8">
              <div>
                <div className="flex items-center gap-1 text-gray-400 font-bold text-[10px] uppercase tracking-wider mb-1">
                  <MapPin size={12} /> {weather.location}
                </div>
                <h3 className="text-3xl font-black text-gray-900">{weather.temp}°C</h3>
                <p className="text-sm font-bold text-gray-500">{weather.condition}</p>
              </div>
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
                {weather.condition.includes('Rain') ? <CloudRain size={32} /> : weather.condition.includes('Clear') ? <Sun size={32} /> : <Wind size={32} />}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* AQI Widget */}
              {(() => {
                const info = getAQIInfo(weather.aqi);
                return (
                  <div className={cn("p-4 rounded-2xl border border-transparent", info.bg)}>
                    <div className="flex items-center gap-2 mb-1">
                      <info.icon size={16} className={info.color} />
                      <span className={cn("text-[10px] font-black uppercase", info.color)}>{info.label}</span>
                    </div>
                    <div className="text-xl font-black text-gray-900">{weather.aqi}</div>
                    <div className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">US-AQI Index</div>
                  </div>
                );
              })()}

              <div className="p-4 bg-gray-50 rounded-2xl flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-1 text-gray-400">
                  <Thermometer size={16} />
                  <span className="text-[10px] font-black uppercase">Feel Temp</span>
                </div>
                <div className="text-xl font-black text-gray-900">{Math.round(weather.temp + 2)}°C</div>
                <div className="text-[10px] font-medium text-gray-500 uppercase tracking-tighter">Mild Humidity</div>
              </div>
            </div>
          </div>

          {/* Health Recommendation */}
          <div className="bg-gray-900 text-white p-5 rounded-3xl shadow-xl">
             <div className="flex items-center gap-2 mb-3">
               <ShieldCheck className="text-green-400" size={20} />
               <h4 className="text-sm font-bold">Health Advisory</h4>
             </div>
             <p className="text-xs text-gray-400 leading-relaxed italic font-medium">
               "{getAQIInfo(weather.aqi).desc} Mask up if you're in traffic or dense urban zones."
             </p>
          </div>
          
          <div className="flex gap-3">
            <button 
              className="flex-1 bg-emerald-600 text-white p-4 rounded-2xl font-bold text-xs shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 active:scale-95 transition-transform"
              onClick={() => navigate('/diet')}
            >
              Diet Advisor <Sun size={16} />
            </button>
            <button 
              className="flex-1 bg-slate-900 text-white p-4 rounded-2xl font-bold text-xs shadow-lg shadow-slate-100 flex items-center justify-center gap-2 active:scale-95 transition-transform"
              onClick={() => navigate('/activities')}
            >
              Safe Activities <Wind size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function RefreshCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}
