import { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Globe, MapPin, AlertTriangle, Users, Heart, Share2, Info, Search } from 'lucide-react';
import { cn } from '../lib/utils';

const crises = [
  { id: 1, title: 'Extreme Heatwave', location: 'India (Delhi/UP)', status: 'Critical', time: '1h ago', details: 'Severe heatwave conditions with temperatures touching 49°C. Power grids under critical load.', impact: '240M People affected', severity: 'Severe' },
  { id: 2, title: 'Typhoon Preparation', location: 'Japan (Okinawa)', status: 'Warning', time: '3h ago', details: 'Tropical storm strengthening into a Category 4 typhoon. Evacuation of coastal areas in progress.', impact: '2.4M Residents', severity: 'High' },
  { id: 3, title: 'Amazon Deforestation Spike', location: 'Brazil (Manaus)', status: 'Active', time: '6h ago', details: 'Satellite data indicates 15% increase in clearing activities. Local enforcement deployed.', impact: 'Global Carbon Sink', severity: 'High' },
  { id: 4, title: 'Flash Flood Alert', location: 'Italy (Emilia-Romagna)', status: 'Active', time: '5h ago', details: 'Heavy rainfall causing river levels to breach safety limits. Evacuation protocols initiated.', impact: '20K Households', severity: 'High' },
  { id: 5, title: 'Wildfire Progression', location: 'Canada (Alberta)', status: 'Monitoring', time: '12h ago', details: 'Dry conditions and wind gusts shifting fire perimeter towards populated centers.', impact: '85K Hectares', severity: 'Moderate' },
  { id: 6, title: 'Coral Bleaching Event', location: 'Australia (GBR)', status: 'Critical', time: '24h ago', details: 'Rising sea temperatures causing widespread bleaching in the northern sector.', impact: 'Marine Ecosystem', severity: 'Severe' },
  { id: 7, title: 'Drought Emergency', location: 'Ethiopia', status: 'Alert', time: '2 days ago', details: 'Consecutive failed rainy seasons causing severe water scarcity for livestock.', impact: '12M People', severity: 'Severe' },
  { id: 8, title: 'Air Quality Crisis', location: 'Pakistan (Lahore)', status: 'Critical', time: '4h ago', details: 'PM2.5 levels exceeding WHO guidelines by 40x due to stubble burning and industrial exhaust.', impact: '14M Residents', severity: 'Severe' },
  { id: 9, title: 'Mekong River Lows', location: 'Vietnam (Mekong Delta)', status: 'Warning', time: '18h ago', details: 'Saltwater intrusion reaching record depths as river flow hits historic lows, threatening rice crops.', impact: 'Sustainable Farming', severity: 'High' },
  { id: 10, title: 'Sargassum Influx', location: 'Mexico (Cancun)', status: 'Active', time: '1 day ago', details: 'Record amounts of seaweed washing ashore, impacting marine life and local tourism ecosystem.', impact: 'Coastal Health', severity: 'Moderate' },
  { id: 11, title: 'Melting Glaciers Alert', location: 'Switzerland (Alps)', status: 'Monitoring', time: '3 days ago', details: 'Record velocity in ice loss observed in Aletsch Glacier during recent warm spell.', impact: 'Water Reservoirs', severity: 'High' },
  { id: 12, title: 'Oil Spill Response', location: 'Nigeria (Delta Region)', status: 'Emergency', time: '12h ago', details: 'Pipeline rupture affecting 5,000 hectares of mangrove forest. Cleanup efforts impeded by terrain.', impact: 'Local Communities', severity: 'Severe' },
  { id: 13, title: 'Coastal Erosion', location: 'Alaska, USA (Barrow)', status: 'Urgent', time: '5 days ago', details: 'Loss of permafrost leading to rapid cliff retreat, threatening indigenous shoreline structures.', impact: 'Native Villages', severity: 'High' },
  { id: 14, title: 'Sandstorm Surge', location: 'Saudi Arabia (Riyadh)', status: 'Active', time: '2h ago', details: 'Visibility reduced to zero in several highway corridors as desert winds intensify.', impact: 'Transport Safety', severity: 'Moderate' },
  { id: 15, title: 'Drought Alert', location: 'Spain (Barcelona)', status: 'Active', time: '12h ago', details: 'Strictest water restrictions in history as regional reservoirs hit 15% capacity.', impact: '6M Residents', severity: 'High' },
  { id: 16, title: 'Volcanic Activity', location: 'Iceland (Grindavik)', status: 'Warning', time: '6h ago', details: 'Sustained seismic swarms indicating imminent fissure eruption. Evacuation zone expanded.', impact: 'Local Infrastructure', severity: 'High' },
  { id: 17, title: 'Heat Dome', location: 'USA (Texas)', status: 'Active', time: '1 day ago', details: 'Consecutive weeks of 40°C+ heat threatening livestock and statewide energy stability.', impact: 'Energy Grid', severity: 'Moderate' },
  { id: 18, title: 'Monsoon Intensity', location: 'Bangladesh', status: 'Alert', time: '18h ago', details: 'Early seasonal rains causing river breaches in northern districts. 50K residents displaced.', impact: 'Regional Ag', severity: 'High' },
  { id: 19, title: 'Permafrost Thaw', location: 'Russia (Yakutsk)', status: 'Monitoring', time: '4 days ago', details: 'Infrastructure damage reported as rising ground temperatures destabilize building foundations.', impact: 'Arctic Cities', severity: 'Moderate' },
  { id: 20, title: 'Peatland Fires', location: 'Indonesia (Sumatra)', status: 'Critical', time: '1h ago', details: 'Subterranean fires releasing high CO2 levels. Transboundary haze affecting neighboring regions.', impact: 'Carbon Storage', severity: 'Severe' },
];

export default function CrisisCenter() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCrises = crises.filter(crisis => 
    crisis.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    crisis.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    crisis.details.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-8 pb-32">
      <div className="text-center">
        <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-2">
          Global Crisis Center <Globe size={20} className="text-blue-500" />
        </h2>
        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Monitoring 197 Nations & Territories</p>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search size={18} className="text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Search global hazards (e.g. Asia, wildfire...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-emerald-100 p-4 pl-12 rounded-[1.5rem] shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all"
        />
      </div>

      {/* Emergency Alert Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-rose-500 p-5 rounded-[2.5rem] text-white shadow-xl shadow-rose-100 flex items-center gap-4 border-4 border-rose-400"
      >
        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
          <AlertTriangle size={28} className="animate-pulse" />
        </div>
        <div>
          <h3 className="text-sm font-black uppercase tracking-tighter">Emergency Protocol Active</h3>
          <p className="text-[10px] font-medium opacity-90 leading-tight">Response teams deployed to 12 major climate hotspots worldwide.</p>
        </div>
      </motion.div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-[2rem] border border-emerald-100 shadow-sm">
          <p className="text-[8px] font-black uppercase text-gray-400 mb-1">Active Alerts</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-black text-slate-900 leading-none">24</span>
            <span className="text-[10px] text-rose-500 font-black mb-0.5">+4 this week</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-[2rem] border border-emerald-100 shadow-sm">
          <p className="text-[8px] font-black uppercase text-gray-400 mb-1">Resources Deployed</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-black text-slate-900 leading-none">$4.2M</span>
            <span className="text-[10px] text-emerald-500 font-black mb-0.5">EcoFund</span>
          </div>
        </div>
      </div>

      {/* Crisis Feed */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
             <ShieldAlert size={16} className="text-rose-500" />
             Active Feed
           </h3>
           <span className="text-[8px] font-black bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">LIVE</span>
        </div>

        {filteredCrises.length > 0 ? (
          filteredCrises.map((crisis, i) => (
            <motion.div
              key={crisis.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden"
            >
              <div className={cn(
                "absolute top-0 right-0 px-4 py-1 pb-2 rounded-bl-3xl text-[8px] font-black uppercase tracking-tighter text-white",
                crisis.severity === 'Severe' ? "bg-rose-600" : crisis.severity === 'High' ? "bg-orange-500" : "bg-amber-400"
              )}>
                {crisis.severity} Impact
              </div>

              <div className="flex items-center gap-2 text-rose-500 mb-2">
                <MapPin size={12} />
                <span className="text-[10px] font-black uppercase tracking-widest">{crisis.location}</span>
                <span className="text-[8px] font-bold text-gray-300">• {crisis.time}</span>
              </div>

              <h4 className="text-lg font-black text-slate-900 leading-tight mb-2">{crisis.title}</h4>
              <p className="text-[10px] text-gray-500 font-medium leading-relaxed mb-4">{crisis.details}</p>

              <div className="flex items-center gap-4 pt-4 border-t border-gray-50 mt-auto">
                <div className="flex items-center gap-1.5">
                  <Users size={14} className="text-gray-400" />
                  <span className="text-[10px] font-black text-slate-700">{crisis.impact}</span>
                </div>
                <div className="flex ml-auto gap-2">
                  <button className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-emerald-50 hover:text-emerald-500 transition-colors">
                    <Share2 size={14} />
                  </button>
                  <button className="h-8 px-4 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-tighter hover:bg-emerald-500 transition-all flex items-center gap-1.5">
                    <Heart size={12} fill="currentColor" /> Help
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-12 px-6">
            <div className="w-20 h-20 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-300 mx-auto mb-4">
              <Search size={40} />
            </div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No Crises Found</p>
            <p className="text-[10px] text-gray-400 font-medium mt-2 leading-relaxed">Try searching for broader terms like "Global" or "Asia".</p>
          </div>
        )}
      </section>

      {/* Informational Footer */}
      <div className="bg-slate-900 p-6 rounded-[2.5rem] text-white flex gap-4 items-start">
        <Info size={20} className="text-white/40 shrink-0 mt-0.5" />
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Global Data Source</p>
          <p className="text-[10px] font-medium leading-relaxed opacity-90">
            Crisis data is aggregated from Copernicus Emergency Management Service, USGS Volcano hazards, and GDACS international monitoring systems.
          </p>
        </div>
      </div>
    </div>
  );
}
