import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TargetIcon, EyeIcon, HeartIcon, LinkedInIcon, XIcon, InstagramIcon } from './icons';
import Animated from './Animated';
import { api } from '../services/api';
import { TiltCard } from './ui/tilt-card';
import { FlippingCard } from './ui/flipping-card';

interface TeamMember {
  avatar: string;
  name: string;
  role: string;
  bio: string;
  socials: {
    linkedin: string;
    x: string;
    instagram: string;
  }
}

const defaultMembers: TeamMember[] = [
    {
        avatar: "ceo.jpeg",
        name: "Christopher Sinkamba",
        role: "Founder & CEO",
        bio: "Christopher Sinkamba is a serial entrepreneur with a passion for leveraging technology to solve systemic challenges. Witnessing the untapped potential of innovators across Tanzania, he founded PAWIN to create the ecosystem he wished he had as a young founder. His vision is to build a self-sustaining engine for African growth, powered by local talent and global collaboration.",
        socials: { linkedin: "https://www.linkedin.com/in/pawin247365/", x: "#", instagram: "#" }
    }
];


const TeamMemberCard: React.FC<{ member: TeamMember; onReadMore: () => void; index: number }> = ({ member, onReadMore, index }) => {
  return (
    <motion.div 
      className="w-full h-96"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        transition: {
          delay: index * 0.1,
          type: 'spring',
          stiffness: 100,
          damping: 15
        }
      }}
    >
      <FlippingCard
frontContent={
  <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
    <div className="relative mb-4">
      <img 
        src={member.avatar} 
        alt={member.name} 
        className="w-32 h-32 rounded-full border-4 border-slate-600 object-cover"
      />
    </div>
    <h4 className="text-xl font-bold text-white">{member.name}</h4>
    <p className="text-[#fe4f51]">{member.role}</p>
    <p className="absolute bottom-4 text-sm text-slate-400 text-center">
      Hover to read the bio
    </p>
  </div>
}
        backContent={
          <div className="flex h-full w-full flex-col items-center justify-center p-5 sm:p-6 text-center">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-7 overflow-hidden relative z-10 mb-4">
              {member.bio}
            </p>
            <div className="flex justify-center space-x-4 relative z-10">
              <a href={member.socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#ffae1f] transition-colors">
                <LinkedInIcon />
              </a>
              <a href={member.socials.x} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#ffae1f] transition-colors">
                <XIcon />
              </a>
              <a href={member.socials.instagram} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#ffae1f] transition-colors">
                <InstagramIcon />
              </a>
            </div>
          </div>
        }
      />
    </motion.div>
  );
};


const TeamMemberModal: React.FC<{ member: TeamMember; onClose: () => void; }> = ({ member, onClose }) => {
  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4" 
      onClick={onClose}
      aria-modal="true" 
      role="dialog"
    >
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm"></div>
      
      {/* Modal Content */}
      <div 
        className="relative bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-700 animate-fade-in-scale"
        onClick={handleModalClick}
      >
        <div className="p-8">
            <button 
              onClick={onClose} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors p-1" 
              aria-label="Close"
            >
                <svg 
                  className="w-6 h-6" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth="2" 
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
            </button>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
                <div className="flex-shrink-0 text-center">
                    <img src={member.avatar} alt={member.name} className="w-40 h-40 rounded-full border-4 border-slate-600 object-cover mb-4" />
                    <div className="flex justify-center space-x-4">
                        <a href={member.socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                          <LinkedInIcon />
                        </a>
                        <a href={member.socials.x} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                          <XIcon />
                        </a>
                        <a href={member.socials.instagram} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                          <InstagramIcon />
                        </a>
                    </div>
                </div>
                <div>
                    <h3 className="text-3xl font-bold text-white mb-1">{member.name}</h3>
                    <p className="text-lg text-[#fe4f51] font-semibold mb-4">{member.role}</p>
                    <p className="text-slate-300 leading-relaxed">{member.bio}</p>
                </div>
            </div>
        </div>
      </div>
       <style>{`
          @keyframes fade-in-scale {
            0% { opacity: 0; transform: scale(0.95); }
            100% { opacity: 1; transform: scale(1); }
          }
          .animate-fade-in-scale {
            animation: fade-in-scale 0.3s ease-out forwards;
          }
        `}</style>
    </div>
  );
};


const ValueCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => {
  return (
    <div className="flex h-full flex-col rounded-lg border-t border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:from-slate-800 hover:to-slate-800/40 hover:shadow-md md:p-7">
       <div className="mb-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-700/70 text-[#ffae1f]">
        {icon}
      </div>
      <h3 className="mb-2 text-base font-semibold leading-tight text-slate-100 md:text-lg">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">{children}</p>
    </div>
  )
}

const About: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(defaultMembers);
  const [groupPhoto, setGroupPhoto] = useState('about_image.jpeg');

  useEffect(() => {
    (async () => {
      try {
        const response = await api.getMedia();
        if (response.data) {
          const gp = response.data.find((d: any) => d.id === 'team_group_photo');
          if (gp?.content_value) setGroupPhoto(gp.content_value);

          const memberIds = new Set<number>();
          response.data.forEach((d: any) => {
            const match = d.id?.match(/^team_member_(\d+)_/);
            if (match) memberIds.add(parseInt(match[1]));
          });
          const sortedIds = [...memberIds].sort((a, b) => a - b);
          const members: TeamMember[] = sortedIds.map((num) => {
            const findVal = (suffix: string) => response.data.find((d: any) => d.id === `team_member_${num}_${suffix}`)?.content_value || '';
            return {
              name: findVal('name'),
              role: findVal('role'),
              bio: findVal('bio'),
              avatar: findVal('avatar') || 'ceo.jpeg',
              socials: {
                linkedin: findVal('linkedin') || '#',
                x: findVal('x') || '#',
                instagram: findVal('instagram') || '#',
              }
            };
          });
          if (members.length > 0) setTeamMembers(members);
        }
      } catch {}
    })();
  }, []);

  const openModal = (member: TeamMember) => {
    setSelectedMember(member);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setSelectedMember(null);
    document.body.style.overflow = 'auto';
  };


  return (
    <div className="bg-slate-900 text-slate-100">
      {/* Hero Section */}
      <section className="py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800 opacity-90"></div>
        <div className="container mx-auto px-6 relative z-10">
          <Animated>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-4">
              We are the architects of Africa's innovative future.
            </h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto text-slate-300">
              PAWIN is more than a platform; it's a movement to unlock potential, foster collaboration, and drive socio-economic change through technology and entrepreneurship.
            </p>
          </Animated>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 bg-slate-800/50">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <Animated className="relative group">
              <TiltCard effect="gravitate" className="rounded-xl">
                <img src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142044/pawin_assets/Pawin%20banner_jpg.jpg" alt="PAWIN Logo" className="rounded-xl shadow-2xl w-full h-auto" />
              </TiltCard>
            </Animated> 
            <Animated>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Our Story</h2>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Founded in Tanzania by a group of passionate young innovators, PAWIN was born from a simple yet powerful observation: countless brilliant ideas across Africa were failing to reach their potential due to a lack of access to funding, mentorship, and a supportive community.
              </p>
              <p className="text-slate-300 leading-relaxed">
                We set out to build the bridge. Our mission is to create a self-sustaining ecosystem where innovators can connect with investors who share their vision, and where a vibrant community can contribute to their success. We believe that by empowering local talent, we can solve local challenges and create a lasting global impact.
              </p>
            </Animated>
          </div>
        </div>
      </section>
      
      {/* Mission, Vision, Values */}
      <section className="py-20 bg-slate-900">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-8 text-left">
            <Animated delay={100}>
              <TiltCard effect="gravitate" className="h-full rounded-xl">
                <ValueCard icon={<TargetIcon className="w-6 h-6 md:w-8 md:h-8 text-[#ffae1f]" />} title="Our Mission">
                  To empower African innovators by providing them with the resources, capital, and community needed to transform their ideas into successful, impactful ventures.
                </ValueCard>
              </TiltCard>
            </Animated>
            <Animated delay={200}>
              <TiltCard effect="gravitate" className="h-full rounded-xl">
                <ValueCard icon={<EyeIcon className="w-6 h-6 md:w-8 md:h-8 text-[#fe4f51]" />} title="Our Vision">
                  To be the leading catalyst for innovation and entrepreneurship in Africa, fostering a future where technology and local talent drive sustainable development.
                </ValueCard>
              </TiltCard>
            </Animated>
            <Animated delay={300} className="col-span-2 md:col-span-1 flex justify-center">
              <div className="w-full max-w-none">
                <TiltCard effect="gravitate" className="h-full rounded-xl">
                  <ValueCard icon={<HeartIcon className="w-6 h-6 md:w-8 md:h-8 text-[#ffae1f]" />} title="Our Values">
                    We are guided by collaboration, integrity, and a relentless belief in the power of innovation to create a better world for all.
                  </ValueCard>
                </TiltCard>
              </div>
            </Animated>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-slate-800/50">
        <div className="container mx-auto px-6 text-center">
          <Animated>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Meet the Team</h2>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-12">
              The passionate individuals dedicated to making our vision a reality.
            </p>
          </Animated>
          <div className="flex justify-center">
            <motion.div 
              className="w-full max-w-sm"
              layout
            >
              <AnimatePresence>
                {teamMembers.map((member, index) => (
                  <TeamMemberCard 
                    key={member.name} 
                    member={member} 
                    onReadMore={() => openModal(member)}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Team Hero Section */}
      <section className="py-20 bg-slate-900">
        <div className="container mx-auto px-6 text-center">
          <Animated>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Our Dedicated Team</h2>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-12">
              The driving force behind our mission, united for Africa's future.
            </p>
          </Animated>
          
          <motion.div
            className="relative max-w-6xl mx-auto overflow-hidden rounded-3xl border border-slate-800 shadow-2xl shadow-black/50 aspect-[21/9]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ 
              opacity: 1, 
              y: 0,
              transition: { duration: 1, ease: "easeOut" }
            }}
            viewport={{ once: true }}
          >
            <img 
              src={groupPhoto}
              alt="The PAWIN Team at our Headquarters" 
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>
          </motion.div>
        </div>
      </section>


      {/* Team Member Modal */}
      <AnimatePresence>
        {selectedMember && (
          <TeamMemberModal 
            member={selectedMember} 
            onClose={closeModal} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default About;
