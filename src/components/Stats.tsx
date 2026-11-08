import React from 'react';
import Animated from './Animated';
import CountUp from './ui/count-up';
import { api } from '../services/api';
import { TiltCard } from './ui/tilt-card';

const StatCard: React.FC<{ value: string; label: string; delay?: number }> = ({ value, label, delay = 0 }) => (
  <Animated delay={delay} className="flex justify-center w-full">
    <TiltCard effect="gravitate" className="w-full rounded-xl h-full">
      <div className="flex h-full w-full min-h-[140px] flex-col items-center justify-center rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md md:min-h-[160px] md:p-7">
        <div className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] mb-1 md:mb-2 tracking-tighter">
          <CountUp 
            from={0}
            to={parseInt(value) || 0} 
            duration={3}
          />
        </div>
        <span className="text-[10px] md:text-sm font-bold uppercase tracking-[0.1em] md:tracking-[0.2em] text-slate-400 text-center">
          {label}
        </span>
      </div>
    </TiltCard>
  </Animated>
);

const Stats: React.FC = () => {
  const [stats, setStats] = React.useState<{ value: string; label: string }[]>([]);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.getMedia();
        if (!response.data) return;
        const statIds = new Set<number>();
        response.data.forEach((d: any) => {
          const match = d.id?.match(/^trajectory_stat_(\d+)_label$/);
          if (match) statIds.add(parseInt(match[1]));
        });
        const sortedIds = [...statIds].sort((a, b) => a - b);
        if (sortedIds.length === 0) return;
        const result = sortedIds.map((num) => {
          const label = response.data.find((d: any) => d.id === `trajectory_stat_${num}_label`);
          const value = response.data.find((d: any) => d.id === `trajectory_stat_${num}_value`);
          return { value: value?.content_value || '0', label: label?.content_value || `Stat ${num}` };
        });
        setStats(result);
      } catch {}
    };
    fetchStats();
  }, []);

  return (
    <section className="py-12 bg-slate-900 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <Animated className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white">Current Trajectory</h2>
        </Animated>
        <div className="grid grid-cols-2 md:flex md:flex-row justify-center gap-4 md:gap-8 max-w-4xl mx-auto">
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
