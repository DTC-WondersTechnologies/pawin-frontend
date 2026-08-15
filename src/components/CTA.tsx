import React, { useState, useEffect } from 'react';
import Animated from './Animated';

interface CTAProps {
  openJoinModal: (interest?: string) => void;
  user?: any;
}

const CTA: React.FC<CTAProps> = ({ openJoinModal, user }) => {
  const [hasJoined, setHasJoined] = useState(() => localStorage.getItem('hasJoined') === 'true');

  useEffect(() => {
    const handler = () => setHasJoined(localStorage.getItem('hasJoined') === 'true');
    window.addEventListener('joinChange', handler);
    return () => window.removeEventListener('joinChange', handler);
  }, []);
  return (
    <section className="py-20">
      <div className="container mx-auto px-6">
        <Animated>
          <div className="bg-gradient-to-r from-[#ffae1f] via-[#fe4f51] to-[#ffae1f] rounded-xl p-6 md:p-12 text-center text-white animate-gradient-pan">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Change the World?</h2>
            <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
              Whether you're an innovator with a big idea, an investor seeking the next big thing, or a community member ready to make an impact, your journey begins here.
            </p>
            {!hasJoined && !user && (
            <button 
              onClick={() => openJoinModal('community')}
              className="bg-white text-[#fe4f51] font-semibold px-8 py-3 rounded-lg hover:bg-slate-100 transition-all duration-300 transform hover:scale-105">
              Join the Movement
            </button>
            )}
          </div>
        </Animated>
      </div>
    </section>
  );
};

export default CTA;
