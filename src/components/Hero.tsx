import React, { useState, useEffect } from 'react';
import { TypeAnimation } from 'react-type-animation';
import { api } from '../services/api';

interface HeroProps {
  openJoinModal: (interest?: string) => void;
  user?: any;
}

const Hero: React.FC<HeroProps> = ({ openJoinModal, user }) => {
  const [hasJoined, setHasJoined] = useState(() => localStorage.getItem('hasJoined') === 'true');
  const [heroImages, setHeroImages] = React.useState<string[]>([
    'https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142029/pawin_assets/student_jpg.jpg'
  ]);
  const [heroVisibles, setHeroVisibles] = React.useState<boolean[]>([true, true, true, true]);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    const handler = () => setHasJoined(localStorage.getItem('hasJoined') === 'true');
    window.addEventListener('joinChange', handler);
    return () => window.removeEventListener('joinChange', handler);
  }, []);

  React.useEffect(() => {
    const fetchHero = async () => {
      const response = await api.getMedia();
      if (!response.data) return;
      const images: string[] = [];
      const visibles: boolean[] = [];
      for (let i = 1; i <= 4; i++) {
        const match = response.data.find((d: any) => d.id === `hero_image_${i}`);
        const visibleMatch = response.data.find((d: any) => d.id === `hero_image_${i}_visible`);
        if (match?.content_value) {
          images.push(match.content_value);
          visibles.push(!visibleMatch?.content_value || visibleMatch.content_value === 'true');
        } else {
          images.push(''); // placeholder to keep index alignment
          visibles.push(true); // default show if no explicit flag
        }
      }
      setHeroImages(images);
      setHeroVisibles(visibles);
    };
    fetchHero();
  }, []);

  React.useEffect(() => {
    if (heroImages.length < 2) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center text-center text-white">
      {heroImages.map((img, i) => {
        const visible = heroVisibles[i] ?? true;
        return (
          <div
            key={i}
            className="absolute inset-0 bg-cover bg-center z-0 transition-opacity duration-1000"
            style={{
              backgroundImage: visible && img ? `url(${img})` : `url(${img})`,
              opacity: visible && i === currentIndex ? 1 : visible ? 0 : 0
            }}
          />
        );
      })}
      
      {/* Fixed dark overlay for text contrast (keeps original hero look) */}
      <div className="absolute inset-0 bg-black/50 z-10"></div>
      
      {/* Bottom gradient overlay (Fixed slate-900 for original look) */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-slate-900 to-transparent z-20"></div>

      {/* Content */}
      <div className="relative z-20 container mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4 mt-0 min-h-[4.5rem] md:min-h-[5.5rem]">
          <TypeAnimation
            sequence={[
              'Transforming Potential into Productivity',
              1000,
              'Empowering African Innovation',
              1000,
              'Building Digital Futures',
              1000,
              'Connecting Talent to Opportunity',
              1000,
              'Driving Socio-Economic Transformation',
              1000,
            ]}
            wrapper="span"
            speed={40}
            deletionSpeed={60}
            style={{ 
              display: 'inline-block',
              textShadow: '0 0 10px rgba(255,174,31,0.3)'
            }}
            repeat={Infinity}
            className="bg-clip-text text-transparent bg-gradient-to-r from-[#ffae1f] to-[#fe4f51]"
          />
        </h1>
        <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8 text-slate-200">
          PAWIN is a youth-led public-impact company in Tanzania, driving innovation, entrepreneurship, and socio-economic transformation.
        </p>
        {!hasJoined && !user && (
        <button 
          onClick={() => openJoinModal('community')}
          className="bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] text-white font-semibold px-8 py-3.5 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_rgba(254,79,81,0.6)]">
          Join the Movement
        </button>
        )}
      </div>
    </section>
  );
};

export default Hero;
