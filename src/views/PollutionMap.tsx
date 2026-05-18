import React from 'react';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, useMap, Marker } from 'react-leaflet';
import { Crosshair, ZoomIn, Search, Globe, ChevronUp, Wind, Info, Trophy } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import axios from 'axios';
import L from 'leaflet';

const OWM_API_KEY = "91352286bf92b942f02c7d1319b64886";

const GLOBAL_POLLUTION_SITES = [
  { name: 'New Delhi', lat: 28.61, lon: 77.20, temp: 42, aqi: 180 },
  { name: 'Kolkata', lat: 22.57, lon: 88.36, temp: 36, aqi: 145 },
  { name: 'Dubai', lat: 25.20, lon: 55.27, temp: 40, aqi: 120 },
  { name: 'London', lat: 51.50, lon: -0.12, temp: 18, aqi: 45 },
  { name: 'New York', lat: 40.71, lon: -74.00, temp: 22, aqi: 55 },
  { name: 'Sydney', lat: -33.86, lon: 151.20, temp: 15, aqi: 30 },
  { name: 'Rio', lat: -22.90, lon: -43.17, temp: 28, aqi: 65 },
  { name: 'Tokyo', lat: 35.67, lon: 139.65, temp: 24, aqi: 40 },
  { name: 'Moscow', lat: 55.75, lon: 37.61, temp: 12, aqi: 35 },
  { name: 'Cairo', lat: 30.04, lon: 31.23, temp: 35, aqi: 110 },
  { name: 'Beijing', lat: 39.90, lon: 116.40, temp: 28, aqi: 165 },
  { name: 'Paris', lat: 48.85, lon: 2.35, temp: 20, aqi: 48 },
  { name: 'São Paulo', lat: -23.55, lon: -46.63, temp: 25, aqi: 72 },
  { name: 'Bangkok', lat: 13.75, lon: 100.50, temp: 37, aqi: 135 },
  { name: 'Lagos', lat: 6.45, lon: 3.38, temp: 31, aqi: 155 },
];

function getMarkerColor(value: number, type: 'temp' | 'aqi') {
  if (type === 'temp') {
    if (value <= -10) return '#6b0f9c'; 
    if (value <= 0) return '#3b82f6';   
    if (value <= 10) return '#22d3ee';  
    if (value <= 20) return '#4ade80';  
    if (value <= 30) return '#facc15';  
    if (value <= 40) return '#fb923c';  
    if (value <= 50) return '#f87171';  
    return '#be123c';                  
  }
  if (value <= 50) return '#10b981';   
  if (value <= 100) return '#fbbf24';  
  if (value <= 150) return '#f97316';  
  if (value <= 200) return '#ef4444';  
  if (value <= 300) return '#7c3aed';  
  return '#881337';                  
}

function createMapIcon(value: string | number, type: 'temp' | 'aqi') {
  const numericValue = typeof value === 'string' ? parseFloat(value) : value;
  const bgColor = getMarkerColor(numericValue, type);
  const isDark = (type === 'temp' && (numericValue > 40 || numericValue < -10)) || (type === 'aqi' && numericValue > 150);
  const textColor = isDark ? 'text-white' : 'text-slate-900';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div class="flex flex-col items-center group">
        <div class="backdrop-blur-sm border-2 border-white/60 px-2 py-0.5 rounded-full shadow-lg transition-transform group-hover:scale-125" style="background-color: ${bgColor}">
          <span class="text-[9px] font-black ${textColor}">${value}${type === 'temp' ? '°' : ''}</span>
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

function MapEvents({ mode }: { mode: 'temp' | 'aqi' }) {
  const map = useMap();
  const { setLocation } = useStore();

  React.useEffect(() => {
    map.on('click', async (e) => {
      const { lat, lng } = e.latlng;
      try {
        if (mode === 'temp') {
          const res = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${OWM_API_KEY}`);
          const temp = Math.round(res.data.main.temp);
          const name = res.data.name || 'Remote Area';
          setLocation({ name, lat, lon: lng, temp });
        } else {
          const res = await axios.get(`https://api.waqi.info/feed/geo:${lat};${lng}/?token=demo`);
          const aqi = res.data.data.aqi;
          const name = res.data.data.city?.name || 'Local Area';
          setLocation({ name, lat, lon: lng, aqi });
        }
      } catch (err) {
        console.error(err);
      }
    });

    return () => {
      map.off('click');
    };
  }, [map, mode, setLocation]);

  return null;
}

function ActivitiesPanel({ value, name }: { value?: number, name?: string }) {
  if (!value) return null;

  const getAdvice = () => {
    if (value > 200) return {
      do: ['Stay indoors only', 'Run air purifiers', 'N95 masks if moving'],
      dont: ['Opening windows', 'Any outdoor exertion']
    };
    if (value > 100) return {
      do: ['Reduce outdoor time', 'Wear face masks', 'Sensitive groups stay in'],
      dont: ['Running or cycling']
    };
    return {
      do: ['All outdoor activities', 'Ventilate rooms'],
      dont: ['None - Good quality']
    };
  };

  const advice = getAdvice();

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white/95 backdrop-blur-xl p-4 rounded-2xl border border-slate-200 shadow-2xl w-full pointer-events-auto"
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Health & Activities</p>
          <p className="text-sm font-black text-slate-800">{name}</p>
        </div>
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white bg-emerald-500">
           <Wind size={16} />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-[9px] font-black text-emerald-600 uppercase mb-1">Recommended</p>
          <ul className="space-y-1">
            {advice.do.map(item => (
              <li key={item} className="text-[10px] font-bold text-slate-700 flex items-center gap-1.5">
                <div className="w-1 h-1 rounded-full bg-emerald-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[9px] font-black text-rose-600 uppercase mb-1">Avoid</p>
          <ul className="space-y-1">
            {advice.dont.map(item => (
              <li key={item} className="text-[10px] font-bold text-slate-700 flex items-center gap-1.5">
                <div className="w-1 h-1 rounded-full bg-rose-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export default function PollutionMap() {
  const { setLocation, location } = useStore();
  const [search, setSearch] = React.useState('');
  const [mode, setMode] = React.useState<'temp' | 'aqi'>('temp');
  const [viewMode, setViewMode] = React.useState<'focus' | 'orbit'>('focus');
  const [mapProps, setMapProps] = React.useState<{center: [number, number], zoom: number}>({
    center: [22.57, 88.36],
    zoom: 6
  });

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const newCenter: [number, number] = [latitude, longitude];
      setMapProps({ center: newCenter, zoom: 12 });
      
      try {
        const res = await axios.get(`https://api.waqi.info/feed/geo:${latitude};${longitude}/?token=demo`);
        const aqi = res.data.data.aqi;
        const name = res.data.data.city?.name || 'Current Location';
        setLocation({ name, lat: latitude, lon: longitude, aqi, temp: 32 });
      } catch (err) {
        console.error(err);
        setLocation({ name: 'Current Location', lat: latitude, lon: longitude });
      }
    });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search) return;
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${search}&limit=1`);
      if (res.data[0]) {
        const { lat, lon, display_name } = res.data[0];
        const newCenter: [number, number] = [parseFloat(lat), parseFloat(lon)];
        setMapProps({ center: newCenter, zoom: 10 });
        setLocation({ name: display_name.split(',')[0], lat: parseFloat(lat), lon: parseFloat(lon) });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans pb-32">
      <div className="px-6 py-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center text-white italic font-black text-2xl shadow-lg shadow-emerald-200/50">
            E
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-tighter text-slate-800">EcoLens</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-0.5">Environmental Guardian</p>
          </div>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
           <button 
            onClick={() => setMode('temp')}
            className={cn("px-4 py-2 rounded-lg text-[10px] font-black transition-all", mode === 'temp' ? "bg-white text-orange-600 shadow-sm" : "text-slate-400")}
           >TEMP</button>
           <button 
            onClick={() => setMode('aqi')}
            className={cn("px-4 py-2 rounded-lg text-[10px] font-black transition-all", mode === 'aqi' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-400")}
           >AQI</button>
        </div>
      </div>

      <div className="px-6 py-2 flex items-center gap-3 shrink-0">
        <div className="flex-1 bg-slate-100 p-1.5 rounded-full flex gap-1">
          <button 
            onClick={() => setViewMode('focus')}
            className={cn("flex-1 py-2 px-4 rounded-full text-[10px] font-black tracking-widest transition-all", viewMode === 'focus' ? "bg-white text-slate-900 shadow-md" : "text-slate-400")}
          >FOCUS</button>
          <button 
            onClick={() => setViewMode('orbit')}
            className={cn("flex-1 py-2 px-4 rounded-full text-[10px] font-black tracking-widest transition-all", viewMode === 'orbit' ? "bg-white text-slate-900 shadow-md" : "text-slate-400")}
          >ORBIT</button>
        </div>
        <button 
          onClick={handleLocateMe}
          className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm transition-transform active:scale-95"
        >
          <Crosshair size={24} strokeWidth={2.5} />
        </button>
      </div>

      <div className="px-6 py-4 relative h-[450px] shrink-0">
        <div className="w-full h-full rounded-[40px] overflow-hidden border-4 border-slate-50 shadow-2xl relative bg-slate-50">
          <MapContainer 
            // @ts-ignore
            center={mapProps.center} 
            zoom={mapProps.zoom} 
            style={{ height: '100%', width: '100%', background: '#f8fafc' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            <TileLayer
              url={mode === 'temp' 
                ? `https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`
                : `https://tiles.aqicn.org/tiles/usepa-aqi/{z}/{x}/{y}.png?token=demo`}
              opacity={0.6}
            />
            
            <ChangeView center={mapProps.center} zoom={mapProps.zoom} />
            <MapEvents mode={mode} />

            {GLOBAL_POLLUTION_SITES.map((site) => (
              <Marker 
                key={site.name} 
                position={[site.lat, site.lon]} 
                icon={createMapIcon(mode === 'temp' ? site.temp : site.aqi, mode)}
                eventHandlers={{
                  click: () => setLocation({ name: site.name, lat: site.lat, lon: site.lon, aqi: site.aqi, temp: site.temp })
                }}
              />
            ))}
          </MapContainer>
        </div>
      </div>

      <div className="px-8 py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">
            {mode === 'temp' ? 'Thermal Gradient (°C)' : 'AQI Concentration'}
          </span>
          <Info size={12} className="text-slate-300" />
        </div>
        <div className="relative pt-2">
          <div className={cn(
            "h-3 rounded-full shadow-inner",
            mode === 'temp' 
              ? "bg-gradient-to-r from-[#6b0f9c] via-[#3b82f6] via-[#22d3ee] via-[#4ade80] via-[#facc15] via-[#fb923c] to-[#be123c]"
              : "bg-gradient-to-r from-[#10b981] via-[#fbbf24] via-[#f97316] to-[#881337]"
          )} />
          <div className="flex justify-between mt-2 px-1">
            {mode === 'temp' ? (
              ['-30', '-10', '0', '10', '20', '30', '40', '50'].map(v => (
                <span key={v} className="text-[9px] font-black text-slate-400">{v}</span>
              ))
            ) : (
              ['0', '50', '100', '150', '200', '300', '400', '500'].map(v => (
                <span key={v} className="text-[9px] font-black text-slate-400">{v}</span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <div className="bg-slate-50 rounded-[32px] p-6 border border-slate-100 shadow-sm">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Discovery</h3>
              <div className="flex items-center gap-1.5 bg-orange-100 px-2 py-1 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                <span className="text-[8px] font-black text-orange-700 uppercase">Thermal Feed Active</span>
              </div>
            </div>

            <form onSubmit={handleSearch} className="relative">
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search city or coords..."
                className="w-full bg-white border border-slate-200 p-4 pl-12 rounded-2xl text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all shadow-sm"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <button 
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-slate-800 active:scale-95 transition-all"
              >
                Go
              </button>
            </form>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {['New Delhi', 'Paris', 'New York', 'Tokyo', 'London'].map(city => (
                <button 
                  key={city}
                  onClick={() => setSearch(city)}
                  className="whitespace-nowrap px-4 py-2 bg-white border border-slate-100 rounded-full text-[10px] font-black text-slate-500 hover:text-emerald-600 hover:border-emerald-100 transition-all shadow-sm"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {location && (
        <div className="px-6 pb-12">
           <ActivitiesPanel 
            value={mode === 'temp' ? location?.temp : location?.aqi} 
            name={location?.name}
          />
        </div>
      )}
    </div>
  );
}
