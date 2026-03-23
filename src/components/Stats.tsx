import React from 'react';
import Animated from './Animated';

import { Counter } from './ui/animated-counter';

const StatCard: React.FC<{ value: string; label: string; delay?: number }> = ({ value, label, delay = 0 }) => (
  <Animated delay={delay} className="flex justify-center">
    <div className="flex flex-col items-center justify-center p-8 w-full max-w-[280px] min-h-[160px] bg-slate-800/40 border border-slate-700/50 rounded-xl backdrop-blur-md shadow-sm transition-all duration-300 hover:shadow-md hover:bg-slate-800/60">
      <Counter 
        end={parseInt(value) || 0} 
        duration={50}
        fontSize={48}
        className="bg-clip-text text-transparent bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] mb-2 tracking-tighter"
      />
      <span className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 text-center">
        {label}
      </span>
    </div>
  </Animated>
);

const Stats: React.FC = () => {
  const stats = [
    { value: '0', label: 'Active Members' },
    { value: '0', label: 'Projects' },
    { value: '0', label: 'Investors' },
  ];

  return (
    <section className="py-12 bg-slate-900 overflow-hidden">
      <div className="container mx-auto px-6">
        <Animated className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white">Current Trajectory</h2>
        </Animated>
        <div className="flex flex-wrap justify-center gap-6 md:gap-8">
          {stats.map((stat, idx) => (
            <StatCard 
              key={stat.label} 
              value={stat.value} 
              label={stat.label} 
              delay={idx * 150} 
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
