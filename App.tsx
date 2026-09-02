import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import Loader from './src/components/Loader';
import { Navbar1Demo as Header } from './src/components/blocks/Navbar1Demo';
import Hero from './src/components/Hero';
import Nexus from './src/components/Nexus';
import { StickyScrollRevealDemo as PathToSuccess } from './src/components/blocks/StickyScrollRevealDemo';
import FeaturedInnovations from './src/components/FeaturedInnovations';
import Testimonials from './src/components/Testimonials';
import PromoVideo from './src/components/PromoVideo';
import CTA from './src/components/CTA';
import { StickyFooter } from './src/components/ui/sticky-footer';
import Contact from './src/components/Contact';
import About from './src/components/About';
import Careers from './src/components/Careers';
import Innovators from './src/components/Innovators';
import { Investors } from './src/components/Investors';
import Community from './src/components/Community';
import JoinModal from './src/components/JoinModal';
import ParticleBackground from './src/components/ParticleBackground';
import ScrollToTop from './src/components/ScrollToTop';
import SignIn from './src/components/SignIn';
import SignUp from './src/components/SignUp';
import AuthCallback from './src/components/AuthCallback';
import TellUsMore from './src/components/TellUsMore';
import { TiltCardDemo } from './src/components/TiltCardDemo';
import Stats from './src/components/Stats';
import ProjectDetail from './src/components/ProjectDetail';
import PrivacyPolicy from './src/components/PrivacyPolicy';
import TermsOfService from './src/components/TermsOfService';
import AdminDashboard from './src/components/AdminDashboard';
import AdminLogin from './src/components/AdminLogin';

import { api } from './src/services/api';

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinModalConfig, setJoinModalConfig] = useState<{interest: string; jobTitle?: string}>({ interest: 'general' });
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      const response = await api.verifyToken();
      if (response.data) {
        setUser(response.data);
        setProfile(response.data.profile);
        const pendingInterest = sessionStorage.getItem('pendingInterest');
        if (pendingInterest) {
          sessionStorage.removeItem('pendingInterest');
          const pendingJobTitle = sessionStorage.getItem('pendingJobTitle') || undefined;
          sessionStorage.removeItem('pendingJobTitle');
          setJoinModalConfig({ interest: pendingInterest, jobTitle: pendingJobTitle });
          setIsJoinModalOpen(true);
        }
        const pendingJoin = sessionStorage.getItem('pendingJoin');
        if (pendingJoin) {
          sessionStorage.removeItem('pendingJoin');
          try {
            const data = JSON.parse(pendingJoin);
            await api.submitApplication({
              full_name: data.name,
              email: data.email,
              interest_type: data.interest,
              ...(data.message ? { message: data.message } : {}),
            });
            localStorage.setItem('hasJoined', 'true');
            window.dispatchEvent(new CustomEvent('joinChange'));
            setJoinModalConfig({ interest: data.interest });
            setIsJoinModalOpen(true);
          } catch (e) {
            // silent fail - form data was invalid
          }
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    };

    fetchUserAndProfile();

    window.addEventListener('authChange', fetchUserAndProfile);
    return () => window.removeEventListener('authChange', fetchUserAndProfile);
  }, [location.pathname]);

  // Map state to URL paths
  const setCurrentPage = (page: string) => {
    if (page === 'home') navigate('/');
    else navigate(`/${page}`);
  };

  const currentPage = location.pathname === '/' ? 'home' : location.pathname.substring(1);
  const isAuthPage = location.pathname === '/signin' || location.pathname === '/signup' || location.pathname.startsWith('/auth/callback') || location.pathname.startsWith('/signup/');
  const isAdminPage = location.pathname === '/admin' || location.pathname === '/admin-login';
  const hideLayout = isAuthPage || isAdminPage;

  const openJoinModal = (interest = 'general', options: { jobTitle?: string } = {}) => {
    setJoinModalConfig({ interest, ...options });
    setIsJoinModalOpen(true);
  };

  const closeJoinModal = () => {
    setIsJoinModalOpen(false);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <Loader />
      <div className="min-h-screen flex flex-col bg-slate-900 text-slate-300 font-sans antialiased">
        {/* Global Particle Background (Hidden on Auth/Admin Pages) */}
        {!hideLayout && (
          <div className="fixed inset-0 -z-10 text-slate-400 opacity-60">
            <ParticleBackground />
          </div>
        )}
        
        {/* Semi-transparent overlay for better readability */}
        <div className="fixed inset-0 -z-10 bg-slate-900/40 pointer-events-none"></div>
        
        {!hideLayout && (
          <Header 
            currentPage={currentPage} 
            setCurrentPage={setCurrentPage} 
            openJoinModal={openJoinModal} 
            user={user}
            profile={profile}
          />
        )}

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={
              <>
                <Hero openJoinModal={openJoinModal} user={user} />
                <Nexus />
                <Stats />
                <PathToSuccess />
                <FeaturedInnovations />
                <PromoVideo />
                <Testimonials />
                <CTA openJoinModal={openJoinModal} user={user} />
              </>
            } />
            <Route path="/signin" element={<SignIn setCurrentPage={setCurrentPage} />} />
            <Route path="/signup" element={<SignUp setCurrentPage={setCurrentPage} />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/signup/tell-us-more" element={<TellUsMore />} />
            <Route path="/tilt-demo" element={<TiltCardDemo />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/projects/:name" element={<ProjectDetail />} />
            <Route path="/innovators" element={<Innovators openJoinModal={openJoinModal} />} />
            <Route path="/investors" element={<Investors openJoinModal={openJoinModal} />} />
            <Route path="/community" element={<Community openJoinModal={openJoinModal} />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/about" element={<About />} />
            <Route path="/careers" element={<Careers openJoinModal={openJoinModal} />} />
            {/* Fallback to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {!hideLayout && (
          <StickyFooter setCurrentPage={setCurrentPage} />
        )}

        <JoinModal 
          isOpen={isJoinModalOpen} 
          onClose={closeJoinModal} 
          interest={joinModalConfig.interest}
          jobTitle={joinModalConfig.jobTitle}
          user={user}
        />
        <ScrollToTop />
      </div>
    </>
  );
};

export default App;
