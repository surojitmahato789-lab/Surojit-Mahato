import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Camera, Upload, RefreshCw, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import axios from 'axios';
import { cn } from '../lib/utils';

interface UpcyclingIdea {
  title: string;
  difficulty: string;
  time: string;
  materials: string;
}

interface AnalysisResult {
  item: string;
  category: string;
  recyclabilityScore: number;
  disposalInstructions: string;
  upcyclingIdeas: UpcyclingIdea[];
}

export default function TrashLens() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addActivity, updateScore, incrementScanned } = useStore();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyzeWaste(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeWaste = async (imageData: string) => {
    setIsAnalyzing(true);
    setResult(null);
    setError(null);
    try {
      const res = await axios.post('/api/gemini/trashlens', { image: imageData });
      setResult(res.data);
      addActivity({
        type: 'scan',
        title: `Scanned ${res.data.item}`,
        description: `Identified as ${res.data.category} waste.`,
        points: 20
      });
      updateScore(20);
      incrementScanned();
    } catch (e: any) {
      console.error(e);
      const msg = e.response?.data?.error || 'AI analysis failed. Please try again.';
      setError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-black text-gray-900 tracking-tight">TrashLens AI 📷</h2>
        <p className="text-xs text-gray-500 font-medium">Snap a photo to identify waste & get DIY ideas</p>
      </div>

      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="aspect-square bg-white border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-green-400 transition-colors"
        >
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-600">
            <Camera size={32} />
          </div>
          <div className="text-center">
            <p className="font-bold text-sm text-gray-900">Upload or Take Photo</p>
            <p className="text-[10px] text-gray-400">Supports JPG, PNG</p>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative aspect-square rounded-3xl overflow-hidden shadow-lg border border-gray-100 bg-black">
            <img src={image} alt="Waste" className="w-full h-full object-cover" />
            <button 
              onClick={reset}
              className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full text-gray-900 shadow-md"
            >
              <RefreshCw size={20} />
            </button>
            {isAnalyzing && (
              <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <RefreshCw size={40} />
                </motion.div>
                <p className="mt-4 font-black tracking-widest text-xs uppercase animate-pulse">Analyzing with AI...</p>
              </div>
            )}
            {error && (
              <div className="absolute inset-0 bg-rose-600/90 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
                <AlertCircle size={40} className="mb-4" />
                <p className="font-bold text-sm mb-4">{error}</p>
                <button 
                  onClick={() => setImage(null)}
                  className="px-6 py-2 bg-white text-rose-600 rounded-full text-[10px] font-black uppercase tracking-widest"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>

          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Category Card */}
              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-black text-gray-900">{result.item}</h3>
                    <span className="text-[10px] font-bold uppercase text-green-600 bg-green-50 px-2 py-1 rounded-full">{result.category}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-green-600">{result.recyclabilityScore}%</div>
                    <div className="text-[8px] font-bold uppercase text-gray-400">Recyclability</div>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-2xl flex gap-3">
                  <Info size={18} className="text-blue-500 shrink-0" />
                  <p className="text-xs text-gray-600 leading-relaxed">{result.disposalInstructions}</p>
                </div>
              </div>

              {/* Upcycling Ideas */}
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-3 px-1 uppercase tracking-wider">Upcycling suggestions ♻️</h3>
                <div className="space-y-3">
                  {result.upcyclingIdeas.map((idea, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-gray-900">{idea.title}</span>
                        <span className={cn(
                          "text-[9px] font-bold uppercase px-2 py-0.5 rounded-full",
                          idea.difficulty === 'Easy' ? "bg-green-100 text-green-700" :
                          idea.difficulty === 'Medium' ? "bg-amber-100 text-amber-700" :
                          "bg-red-100 text-red-700"
                        )}>{idea.difficulty}</span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-gray-500">
                        <span className="flex items-center gap-1 font-medium italic"><RefreshCw size={10} /> {idea.time}</span>
                        <span className="flex items-center gap-1 font-bold uppercase tracking-tight overflow-hidden text-ellipsis whitespace-nowrap">Materials: {idea.materials}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <button 
                onClick={reset}
                className="w-full bg-gray-900 text-white p-4 rounded-2xl font-bold text-sm active:scale-95 transition-transform"
              >
                Scan Another Item
              </button>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
