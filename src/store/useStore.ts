import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Activity {
  id: string;
  type: 'scan' | 'swap' | 'check';
  title: string;
  description: string;
  points: number;
  date: string;
}

interface EcoState {
  earthScore: number;
  ecoPoints: number;
  scannedItemsCount: number;
  aqiStreak: number;
  activities: Activity[];
  location: {
    name: string;
    lat: number;
    lon: number;
    temp?: number;
    aqi?: number;
  } | null;
  cachedAdvisorData: {
    locationName: string;
    aqi: number;
    temp: number;
    data: any;
    timestamp: number;
  } | null;
  
  addActivity: (activity: Omit<Activity, 'id' | 'date'>) => void;
  updateScore: (points: number) => void;
  setLocation: (loc: { name: string; lat: number; lon: number; temp?: number; aqi?: number }) => void;
  setCachedAdvisorData: (data: any, loc: { name: string; aqi: number; temp: number }) => void;
  incrementScanned: () => void;
}

export const useStore = create<EcoState>()(
  persist(
    (set) => ({
      earthScore: 870,
      ecoPoints: 1250,
      scannedItemsCount: 42,
      aqiStreak: 5,
      activities: [
        {
          id: '1',
          type: 'scan',
          title: 'Glass Bottle Scanned',
          description: 'Earned 50 points for recycling glass correctly.',
          points: 50,
          date: new Date().toISOString(),
        }
      ],
      location: {
        name: 'New York, USA',
        lat: 40.7128,
        lon: -74.0060,
      },
      cachedAdvisorData: null,
      addActivity: (activity) => set((state) => ({
        activities: [
          {
            ...activity,
            id: Math.random().toString(36).substr(2, 9),
            date: new Date().toISOString(),
          },
          ...state.activities,
        ].slice(0, 20),
      })),
      updateScore: (points) => set((state) => ({
        ecoPoints: state.ecoPoints + points,
        earthScore: Math.min(1000, state.earthScore + Math.floor(points / 10)),
      })),
      setLocation: (loc) => set({ location: loc }),
      setCachedAdvisorData: (data, loc) => set({ 
        cachedAdvisorData: { 
          data, 
          locationName: loc.name, 
          aqi: loc.aqi, 
          temp: loc.temp, 
          timestamp: Date.now() 
        } 
      }),
      incrementScanned: () => set((state) => ({ scannedItemsCount: state.scannedItemsCount + 1 })),
    }),
    {
      name: 'eco-guardian-storage',
    }
  )
);
