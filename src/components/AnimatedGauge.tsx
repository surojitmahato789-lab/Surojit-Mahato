import { motion } from 'motion/react';

export default function AnimatedGauge({ value, max = 1000 }: { value: number, max?: number }) {
  const percentage = (value / max) * 100;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center h-48 w-48">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="96"
          cy="96"
          r={radius}
          stroke="#E5E7EB"
          strokeWidth="12"
          fill="transparent"
          className="opacity-20"
        />
        <motion.circle
          cx="96"
          cy="96"
          r={radius}
          stroke="#10B981"
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-black text-gray-900"
        >
          {value}
        </motion.span>
        <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Earth Score</span>
      </div>
    </div>
  );
}
