import React from 'react';
import { InnovatorIcon, InvestorIcon, CommunityIcon } from './icons';
import Animated from './Animated';
import { TiltCard } from './ui/tilt-card';

const NexusCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => {
  return (
    <div className="h-full rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md md:p-7 flex flex-col">
      <div className="mb-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-700/70 text-[#ffae1f]">
        {icon}
      </div>
      <h3 className="mb-2 text-base font-semibold leading-tight text-slate-100 md:text-lg">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">{children}</p>
    </div>
  );
};

const Nexus: React.FC = () => {
  return (
    <section className="py-12 md:py-20 bg-slate-900">
      <div className="container mx-auto px-4 md:px-6 text-center">
        <Animated>
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-4 md:mb-6 leading-tight">"What if one idea, one platform, and one purpose could unlock the future of a generation?"</h2>
          <p className="text-sm md:text-lg text-slate-400 max-w-3xl mx-auto mb-10 md:mb-16 px-2">
            PAWIN is where groundbreaking ideas meet strategic capital and community support. We are dedicated to empowering the next generation of creators and leaders in technology and innovation.
          </p>
        </Animated>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-8 text-left">
          <Animated delay={100}>
            <TiltCard effect="gravitate" className="h-full rounded-xl">
              <NexusCard icon={<InnovatorIcon />} title="For Innovators">
                Bring your vision to life. Get access to funding, mentorship, and a vibrant community to help you build, launch, and scale your project.
              </NexusCard>
            </TiltCard>
          </Animated>
          <Animated delay={200}>
            <TiltCard effect="gravitate" className="h-full rounded-xl">
              <NexusCard icon={<InvestorIcon />} title="For Investors">
                Discover and invest in the most promising tech and innovation startups. Our curated platform provides you with vetted opportunities and valuable insights.
              </NexusCard>
            </TiltCard>
          </Animated>
          <Animated delay={300} className="col-span-2 md:col-span-1 flex justify-center">
            <div className="w-full md:w-full max-w-none md:max-w-none">
              <TiltCard effect="gravitate" className="h-full rounded-xl">
                <NexusCard icon={<CommunityIcon />} title="For the Community">
                  Collaborate, learn, and grow. Engage with projects, find a mentor, contribute your skills, and be part of a movement that drives positive change.
                </NexusCard>
              </TiltCard>
            </div>
          </Animated>
        </div>
      </div>
    </section>
  );
};

export default Nexus;
