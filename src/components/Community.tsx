
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar as CalendarIconAlt } from 'lucide-react';
import { CalendarIcon, ChatIcon, LinkedInIcon, XIcon, FintechIcon, HealthtechIcon, CleanTechIcon } from './icons';
import Animated from './Animated';
import { api } from '../services/api';
import { CommunityEventTimeline, type CommunityEvent } from '@/components/ui/community-event-timeline';
import { CardStack, type CardStackItem } from '@/components/ui/card-stack';

interface CommunityProps {
  openJoinModal: (interest?: string) => void;
}


const Community: React.FC<CommunityProps> = ({ openJoinModal }) => {
  const [activeTab, setActiveTab] = useState<'events' | 'moments'>('events');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [winWidth, setWinWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [moments, setMoments] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      const response = await api.getEvents();
      if (response.data) {
        const sorted = [...response.data].sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());
        setEvents(sorted);
      }
    };
    const fetchMoments = async () => {
      const response = await api.getMoments();
      if (response.data) {
        setMoments(response.data);
      }
    };
    fetchEvents();
    fetchMoments();
  }, []);

  useEffect(() => {
    const handleResize = () => setWinWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = winWidth < 768;

  return (
    <div className="bg-slate-900 text-slate-300">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 text-center text-white bg-[url('https://picsum.photos/seed/community/1600/900')] bg-cover bg-center">
        <div className="absolute inset-0 bg-slate-900/70 z-10"></div>
        <div className="relative z-20 container mx-auto px-6">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-4">
            Where Minds Meet & Ideas Ignite
          </h1>
          <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8 text-slate-300">
            Welcome to the heart of PAWIN. A vibrant ecosystem of innovators, experts, and investors collaborating to build the future of Africa.
          </p>
        </div>
      </section>

      {/* Main Content Area with Tabs */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <Animated className="text-center mb-12">
            {/* Tabs */}
            <div className="inline-flex gap-6 md:gap-12">
              <button 
                onClick={() => setActiveTab('events')}
                className={`text-xl md:text-2xl font-bold pb-2 transition-all duration-300 border-b-2 ${activeTab === 'events' ? 'text-white border-[#ffae1f]' : 'text-slate-400 border-transparent hover:text-slate-200 hover:border-slate-500'}`}
              >
                Upcoming Meetups
              </button>
              <button 
                onClick={() => setActiveTab('moments')}
                className={`text-xl md:text-2xl font-bold pb-2 transition-all duration-300 border-b-2 ${activeTab === 'moments' ? 'text-white border-[#ffae1f]' : 'text-slate-400 border-transparent hover:text-slate-200 hover:border-slate-500'}`}
              >
                Moments
              </button>
            </div>
          </Animated>

          <div className="mx-auto w-full px-0 py-4 min-h-[350px] overflow-visible">
            <AnimatePresence mode="wait">
              {activeTab === 'events' ? (
                <motion.div 
                  key="events"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
              
                  {events.length > 0 ? (
                    <CommunityEventTimeline events={events} />
                  ) : (
                    <div className="text-center py-20">
                      <CalendarIconAlt className="size-12 text-slate-700 mx-auto mb-4" />
                      <p className="text-slate-500">No events scheduled at the moment.</p>
                    </div>
                  )}

              </motion.div>
            ) : (
              <motion.div
                key="moments"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <CardStack
                  items={moments.length > 0 ? moments.map((m: any) => ({
                    id: m.id,
                    title: m.title,
                    description: m.description || '',
                    imageSrc: m.image_url
                  })) : [
                    {
                      id: 0,
                      title: "No moments yet",
                      description: "Check back soon!",
                      imageSrc: ""
                    }
                  ]}
                  initialIndex={0}
                  autoAdvance
                  intervalMs={3000}
                  pauseOnHover
                  showDots
                  cardWidth={isMobile ? Math.min(winWidth * 0.75, 280) : 520}
                  cardHeight={isMobile ? 200 : 320}
                  onCardClick={(item) => {
                    if (item.imageSrc) {
                      setSelectedImage(item.imageSrc);
                    }
                  }}
                />
                <div className="flex items-center justify-between mt-4 px-6">
                  <button
                    onClick={() => console.log("Prev")}
                    className="px-4 py-2 bg-slate-800/50 text-slate-400 rounded-lg hover:bg-slate-700 transition-all"
                    aria-label="Previous moment"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 18l-6-6 6-6"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => console.log("Next")}
                    className="px-4 py-2 bg-slate-800/50 text-slate-400 rounded-lg hover:bg-slate-700 transition-all"
                    aria-label="Next moment"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </button>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Image Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950 /90 backdrop-blur-sm p-4 md:p-8"
            onClick={() => setSelectedImage(null)}
          >
            <button 
              className="absolute top-6 right-6 md:top-8 md:right-8 text-slate-400 hover:text-white transition-colors bg-slate-800/50 hover:bg-slate-800 p-2 rounded-full"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-6 h-6 md:w-8 md:h-8" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              src={selectedImage}
              alt="Full view"
              className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl border border-slate-800 object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Community;
