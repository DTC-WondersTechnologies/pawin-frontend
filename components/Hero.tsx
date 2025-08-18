
import React from 'react';
import ParticleBackground from './ParticleBackground';

interface HeroProps {
  openJoinModal: (interest?: string) => void;
}

const Hero: React.FC<HeroProps> = ({ openJoinModal }) => {
  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center text-center text-white">
      {/* Dynamic Background */}
      <ParticleBackground />
      
      {/* Darkening Overlay */}
      <div className="absolute inset-0 bg-slate-900/60 z-10"></div>
      
      {/* Bottom Gradient Overlay for seamless transition */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-slate-900 to-transparent z-10"></div>

      {/* Content */}
      <div className="relative z-20 container mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
          Transforming Potential into Productivity
        </h1>
        <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8 text-slate-300">
          PAWIN is a youth-led public-impact company in Tanzania, driving innovation, entrepreneurship, and socio-economic transformation.
        </p>
        <button 
          onClick={() => openJoinModal('community')}
          className="bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500 text-white font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 hover:[animation-play-state:paused] animate-gradient-move">
          Join the Movement
        </button>
      </div>
    </section>
  );
};

export default Hero;
