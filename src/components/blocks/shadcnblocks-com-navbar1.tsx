import React, { useState, useEffect, useRef } from "react";
import { Book, Menu, Sunset, Trees, Zap, ChevronDown, ChevronLeft, LogOut, LayoutDashboard, User, X, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Lottie from "lottie-react";
import { api } from "../../services/api";
import questionMarkAnimation from "../../assets/question.json";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger,
  SheetClose 
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ShiftingDropDown } from "../ui/shifting-dropdown";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: React.ReactNode;
  items?: MenuItem[];
}

interface Navbar1Props {
  logo?: {
    url: string;
    src: string;
    alt: string;
    title: string;
  };
  menu?: MenuItem[];
  mobileExtraLinks?: {
    name: string;
    url: string;
  }[];
  auth?: {
    login: {
      text: string;
      url: string;
    };
    signup: {
      text: string;
      url: string;
    };
  };
  currentPage: string;
  setCurrentPage: (page: string) => void;
  openJoinModal: (interest?: string) => void;
  user?: any;
  profile?: any;
}



const Navbar1 = ({
  logo = {
    url: "#",
    src: "https://www.shadcnblocks.com/images/block/block-1.svg",
    alt: "logo",
    title: "PAWIN",
  },
  menu = [],
  mobileExtraLinks = [],
  auth = {
    login: { text: "Log in", url: "#" },
    signup: { text: "SignIn/SignUp", url: "#" },
  },
  currentPage,
  setCurrentPage,
  openJoinModal,
  user,
  profile,
}: Navbar1Props) => {
  const [isVisible, setIsVisible] = React.useState(true);
  const [lastScrollY, setLastScrollY] = React.useState(0);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const [dropdownView, setDropdownView] = React.useState<'main' | 'notifications'>('main');

  React.useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== 'undefined') {
        if (window.scrollY > lastScrollY && window.scrollY > 100) { // scrolling down
          setIsVisible(false);
        } else { // scrolling up
          setIsVisible(true);
        }
        setLastScrollY(window.scrollY);
      }
    };

    window.addEventListener('scroll', controlNavbar);
    return () => {
      window.removeEventListener('scroll', controlNavbar);
    };
  }, [lastScrollY]);

  const handleSignOut = async () => {
    setIsSignOutOpen(false);
    await api.logout();
    setCurrentPage('home');
  };

  const [isSignOutOpen, setIsSignOutOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'main' | 'notifications'>('main');

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [applicationStatus, setApplicationStatus] = useState<any>(null);
  const userEmailRef = useRef(user?.email || '');
  userEmailRef.current = user?.email || '';
  const [welcomeTitle, setWelcomeTitle] = useState('Welcome to PAWIN!');
  const [welcomeMessage, setWelcomeMessage] = useState('Thank you for joining the movement. Stay tuned for updates.');

  useEffect(() => {
    const fetchAuto = async () => {
      const [contentRes, notifRes] = await Promise.all([
        api.getMedia(),
        api.getNotifications(),
      ]);
      if (contentRes.data) {
        const titleEntry = contentRes.data.find((d: any) => d.id === 'auto_notification_welcome_title');
        const msgEntry = contentRes.data.find((d: any) => d.id === 'auto_notification_welcome_message');
        if (titleEntry?.content_value) setWelcomeTitle(titleEntry.content_value);
        if (msgEntry?.content_value) setWelcomeMessage(msgEntry.content_value);
      }
      if (notifRes.data && Array.isArray(notifRes.data)) {
        setNotifications(notifRes.data);
        const lastViewed = localStorage.getItem('lastViewedNotifications');
        let count = notifRes.data.filter((n: any) => !lastViewed || new Date(n.created_at) > new Date(lastViewed)).length;
        if (!lastViewed) count += 1;
        setNotificationCount(count);
      }
    };

    fetchAuto();

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    const SSE_BASE = API_BASE.replace('/api', '');
    const es = new EventSource(`${SSE_BASE}/api/notifications/stream`);
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'application_status') {
          if (userEmailRef.current && data.email === userEmailRef.current) {
            setApplicationStatus(data);
          }
          return;
        }
        setNotifications(prev => [data, ...prev]);
        const lastViewed = localStorage.getItem('lastViewedNotifications');
        if (!lastViewed || new Date(data.created_at) > new Date(lastViewed)) {
          setNotificationCount(prev => prev + 1);
        }
      } catch {}
    };

    return () => es.close();
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      const res = await api.getMyApplication();
      if (!cancelled && res.data && res.data.length > 0) {
        setApplicationStatus(res.data[res.data.length - 1]);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [user?.email]);

  useEffect(() => {
    if (isProfileOpen) {
      const refresh = async () => {
        const notifRes = await api.getNotifications();
        if (notifRes.data && Array.isArray(notifRes.data)) {
          setNotifications(notifRes.data);
          const lastViewed = localStorage.getItem('lastViewedNotifications');
          let count = notifRes.data.filter((n: any) => !lastViewed || new Date(n.created_at) > new Date(lastViewed)).length;
          if (!lastViewed) count += 1;
          setNotificationCount(count);
        }
      };
      refresh();
    }
  }, [isProfileOpen]);
  const [editProfileLoading, setEditProfileLoading] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    username: '',
    full_name: '',
    phone_number: '',
    bio: '',
    interest_area: '',
    avatar_url: '',
  });
  const [editProfileError, setEditProfileError] = useState<string | null>(null);

  const openEditProfile = () => {
    setEditProfileData({
      username: user?.username || '',
      full_name: profile?.full_name || '',
      phone_number: profile?.phone_number || '',
      bio: profile?.bio || '',
      interest_area: profile?.interest_area || '',
      avatar_url: profile?.avatar_url || '',
    });
    setEditProfileError(null);
    setEditProfileLoading(false);
    setIsEditProfileOpen(true);
  };

  useEffect(() => {
    if (!isEditProfileOpen) return;
    setEditProfileData({
      username: user?.username || '',
      full_name: profile?.full_name || '',
      phone_number: profile?.phone_number || '',
      bio: profile?.bio || '',
      interest_area: profile?.interest_area || '',
      avatar_url: profile?.avatar_url || '',
    });
  }, [profile, user, isEditProfileOpen]);

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditProfileLoading(true);
    const response = await api.uploadFile(file);
    if (response.data?.url) {
      setEditProfileData(p => ({ ...p, avatar_url: response.data.url }));
    }
    setEditProfileLoading(false);
  };

  const handleEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditProfileLoading(true);
    setEditProfileError(null);
    const response = await api.updateProfile(editProfileData);
    if (response.error) {
      setEditProfileError(response.error);
      setEditProfileLoading(false);
    } else {
      setIsEditProfileOpen(false);
      window.dispatchEvent(new CustomEvent('authChange'));
    }
  };

  return (
    <>
    <section 
      className={cn(
        "py-2 fixed top-0 w-full z-50 transition-transform duration-300",
        isVisible ? "translate-y-0" : "-translate-y-full",
        window.scrollY > 50 ? "bg-slate-900/40 backdrop-blur-md" : "bg-transparent"
      )}
    >      <div className="container mx-auto px-6">
        <nav className="hidden lg:grid lg:grid-cols-3 items-center h-16 relative">
          <div className="flex items-center h-full">
            <button
              onClick={() => setCurrentPage('home')}
              className="relative h-full flex items-center"
            >
              <img
                src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png"
                className="h-32 w-auto absolute top-1/2 -translate-y-1/2 left-0 max-w-none z-50"
                alt="PAWIN Logo"
              />
            </button>
          </div>
          <div className="flex justify-center h-full items-center">
            <ShiftingDropDown 
              onLinkClick={setCurrentPage}
              tabs={menu.map((item, idx) => ({
                id: idx + 1,
                title: item.title,
                url: item.url,
                Component: item.items ? () => (
                  <div className="min-w-[200px]">
                    <div className="grid gap-4">
                      {item.items?.map((subItem) => (
                        <button
                          key={subItem.title}
                          onClick={() => setCurrentPage(subItem.url)}
                          className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-slate-800 w-full"
                        >
                          <div className="mt-1">
                            {subItem.icon}
                          </div>
                          <div className="text-left">
                            <div className="text-sm font-semibold text-white group-hover:text-[#ffae1f] transition-colors">
                              {subItem.title}
                            </div>
                            {subItem.description && (
                              <p className="text-xs text-slate-400 line-clamp-1">
                                {subItem.description}
                              </p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : undefined
              }))} 
            />
          </div>
          <div className="flex justify-end h-full items-center gap-4">
            {/* Logic for Logged In User Avatar */}
            {user ? (
              <div className="relative">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsProfileOpen(!isProfileOpen);
                    setDropdownView('main');
                  }}
                  className="flex items-center gap-2 p-1 pr-3 rounded-full bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 hover:border-[#ffae1f]/50 transition-all group"
                >
                  <div className="relative h-8 w-8">
                    <div className="h-full w-full rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg overflow-hidden bg-gradient-to-br from-[#ffae1f] to-[#fe4f51]">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        user.user_metadata?.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()
                      )}
                    </div>
                    {notificationCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] bg-red-500 border-2 border-red-300 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-lg shadow-red-500/50 px-1">{notificationCount}</span>
                    )}
                  </div>
                  <ChevronDown className={`size-3.5 text-slate-500 group-hover:text-white transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <>
                      {/* Invisible backdrop to catch clicks outside */}
                      <div 
                        className="fixed inset-0 z-[60]" 
                        onClick={() => setIsProfileOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className={`absolute right-0 mt-3 bg-[#0d1117] border border-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[70] overflow-y-auto max-h-[calc(100vh-80px)] ${dropdownView === 'notifications' ? 'sm:w-[500px] w-[calc(100vw-2rem)]' : 'w-72'}`}
                      >
                        {/* Header Section */}
                        <div className="p-5 bg-slate-900/50 border-b border-slate-800/50">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-slate-800 rounded-xl flex items-center justify-center text-[#ffae1f] font-bold text-xl border border-slate-700 overflow-hidden">
                              {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                              ) : (
                                profile?.full_name?.charAt(0).toUpperCase() || user.user_metadata?.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div className="flex-1 truncate">
                              <h3 className="text-sm font-bold text-white truncate">
                                {profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0]}
                              </h3>
                              <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                                {user.email}
                              </p>
                              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#ffae1f]/10 text-[#ffae1f]">
                                {user.role || 'member'}
                              </span>
                              {applicationStatus && (
                                <span className={`inline-block ml-1.5 mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                  applicationStatus.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                                  applicationStatus.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                                  'bg-amber-500/10 text-amber-400'
                                }`}>
                                  {applicationStatus.interest_type} · {applicationStatus.status}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions Section */}
                        {dropdownView === 'main' ? (
                        <div className="p-2">
                          <button 
                            onClick={openEditProfile}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition-all group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-800/50 flex items-center justify-center group-hover:bg-slate-700 transition-all">
                              <User className="size-4" />
                            </div>
                            Edit Profile
                          </button>
                          <button 
                            onClick={() => { setDropdownView('notifications'); setNotificationCount(0); localStorage.setItem('lastViewedNotifications', new Date().toISOString()); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition-all group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-800/50 flex items-center justify-center group-hover:bg-slate-700 transition-all">
                              <Bell className="size-4" />
                            </div>
                            <div className="flex items-center justify-between w-full">
                              <span>Notifications</span>
                              {notificationCount > 0 && (
                              <span className="bg-[#ffae1f] text-[10px] font-bold text-black px-1.5 py-0.5 rounded-full">{notificationCount}</span>
                              )}
                            </div>
                          </button>
                          <button 
                            onClick={() => setIsSignOutOpen(true)}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10 rounded-xl transition-all group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-red-500/5 flex items-center justify-center group-hover:bg-red-500/20 transition-all">
                              <LogOut className="size-4" />
                            </div>
                            Sign Out Account
                          </button>
                        </div>
                        ) : (
                        <div className="p-2">
                          <button 
                            onClick={() => setDropdownView('main')}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition-all group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-800/50 flex items-center justify-center group-hover:bg-slate-700 transition-all">
                              <ChevronLeft className="size-4" />
                            </div>
                            Back
                          </button>
                          <div className="mt-2 space-y-2">
                            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
                              <p className="text-xs font-bold text-[#ffae1f] mb-1">{welcomeTitle}</p>
                              <p className="text-[11px] text-slate-400">{welcomeMessage}</p>
                              <p className="text-[10px] text-slate-600 mt-2">2 hours ago</p>
                            </div>
                            {notifications.map((n) => (
                              <div key={n.id} className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
                                <p className="text-xs font-bold text-white mb-1">{n.title}</p>
                                <p className="text-[11px] text-slate-400">{n.message}</p>
                                <p className="text-[10px] text-slate-600 mt-2">{new Date(n.created_at).toLocaleString()}</p>
                              </div>
                            ))}
                            {notifications.length === 0 && (
                              <p className="text-[11px] text-slate-500 text-center py-4">No new notifications</p>
                            )}
                          </div>
                        </div>
                        )}

                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Button
                size="lg"
                variant="brand"
                className="px-6 font-bold"
                onClick={() => setCurrentPage('signin')}
              >
                SignIn/SignUp
              </Button>
            )}
          </div>
        </nav>
        <div className="block lg:hidden h-14 relative">
          <div className="flex items-center justify-between h-full">
            <button
              onClick={() => setCurrentPage('home')}
              className="relative h-full flex items-center"
            >
              <img
                src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png"
                className="h-12 w-auto max-w-[180px] object-contain"
                alt="PAWIN Logo"
              />
            </button>
            <Sheet onOpenChange={(open) => { if (!open) setMobileView('main'); }}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="border-slate-700 bg-slate-800 text-white hover:bg-[#ffae1f] hover:border-[#ffae1f] transition-all">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-slate-950 border-slate-800 text-slate-100 p-0 overflow-hidden w-4/5 max-w-[400px]">
                <div className="h-full flex flex-col relative">
                  {/* Decorative Background Elements */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffae1f]/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#fe4f51]/5 blur-[80px] rounded-full translate-y-1/2 -translate-x-1/2" />
                  </div>

                  <div className="p-6 relative z-10 h-full flex flex-col">
                    <SheetHeader className="mb-8">
                      <SheetTitle className="text-left">
                        <SheetClose asChild>
                          <button onClick={() => { setCurrentPage('home'); }} className="flex items-center gap-2">
                            <img src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png" className="h-20 w-auto" alt="PAWIN Logo" />
                          </button>
                        </SheetClose>
                      </SheetTitle>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                        className="flex flex-col gap-2"
                      >
                        <Accordion
                          type="single"
                          collapsible
                          className="flex w-full flex-col gap-1"
                        >
                          {menu.map((item, idx) => (
                            <motion.div
                              key={item.title}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.1 + (idx * 0.05) }}
                            >
                              {renderMobileMenuItem(item, setCurrentPage, currentPage)}
                            </motion.div>
                          ))}
                        </Accordion>
                      </motion.div>

                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-8 pt-6 border-t border-slate-800/60"
                      >
                        <div className="grid grid-cols-1 gap-2">
                          {mobileExtraLinks.map((link, idx) => (
                            <SheetClose asChild key={idx}>
                              <button
                                className="flex items-center gap-3 h-12 rounded-xl px-4 text-sm font-medium text-slate-400 transition-all hover:bg-slate-800/50 hover:text-white group"
                                onClick={() => { setCurrentPage(link.url); }}
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-[#ffae1f] transition-colors" />
                                {link.name}
                              </button>
                            </SheetClose>
                          ))}
                        </div>
                      </motion.div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-slate-800/60">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex flex-col gap-3"
                      >
                        {user ? (
                          <div className="flex flex-col gap-3">
                            {mobileView === 'notifications' ? (
                              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
                                <button onClick={() => setMobileView('main')} className="flex items-center gap-2 px-2 py-2 text-sm font-bold text-slate-400 hover:text-white transition-all">
                                  <ChevronLeft className="size-4" />
                                  Back
                                </button>
                                <div className="mt-2 space-y-2">
                                  <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
                                    <p className="text-xs font-bold text-[#ffae1f] mb-1">{welcomeTitle}</p>
                                    <p className="text-[11px] text-slate-400">{welcomeMessage}</p>
                                    <p className="text-[10px] text-slate-600 mt-2">2 hours ago</p>
                                  </div>
                                  {notifications.map((n) => (
                                    <div key={n.id} className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
                                      <p className="text-xs font-bold text-white mb-1">{n.title}</p>
                                      <p className="text-[11px] text-slate-400">{n.message}</p>
                                      <p className="text-[10px] text-slate-600 mt-2">{new Date(n.created_at).toLocaleString()}</p>
                                    </div>
                                  ))}
                                  {notifications.length === 0 && (
                                    <p className="text-[11px] text-slate-500 text-center py-4">No new notifications</p>
                                  )}
                                </div>
                              </div>
                            ) : (
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
                              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-slate-800/50">
                                <div className="h-12 w-12 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center text-white font-bold text-lg overflow-hidden relative">
                                  {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                                  ) : (
                                    profile?.full_name?.charAt(0).toUpperCase() || user.user_metadata?.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div className="flex-1 truncate">
                                  <p className="text-sm font-bold text-white truncate">
                                    {profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0]}
                                  </p>
                                  <p className="text-[10px] text-slate-500 font-medium truncate">
                                    {user.email}
                                  </p>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <SheetClose asChild>
                                  <button onClick={openEditProfile} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition-all">
                                    <User className="size-4" />
                                    Edit Profile
                                  </button>
                                </SheetClose>
                                <button onClick={() => { setMobileView('notifications'); setNotificationCount(0); localStorage.setItem('lastViewedNotifications', new Date().toISOString()); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition-all">
                                  <div className="relative">
                                    <Bell className="size-4" />
                                    {notificationCount > 0 && (
                                      <span className="absolute -top-2 -right-2 h-4 min-w-[14px] bg-red-500 rounded-full flex items-center justify-center text-[8px] font-bold text-white px-1">{notificationCount}</span>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between w-full">
                                    <span>Notifications</span>
                                    {notificationCount > 0 && (
                                    <span className="bg-[#ffae1f] text-[10px] font-bold text-black px-1.5 py-0.5 rounded-full">{notificationCount}</span>
                                    )}
                                  </div>
                                </button>
                                <button onClick={() => setIsSignOutOpen(true)} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
                                  <LogOut className="size-4" />
                                  Sign Out Account
                                </button>
                              </div>
                            </div>
                            )}
                          </div>
                        ) : (
                          <SheetClose asChild>
                            <Button 
                              variant="brand" 
                              size="lg" 
                              className="h-14 w-full font-bold rounded-2xl shadow-lg shadow-[#ffae1f]/10" 
                              onClick={() => setCurrentPage('signin')}
                            >
                              SignIn/SignUp
                            </Button>
                          </SheetClose>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </section>

      {isEditProfileOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsEditProfileOpen(false)} />
          <div className="relative bg-[#0d1117] border border-slate-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Edit Profile</h2>
                <button onClick={() => setIsEditProfileOpen(false)} className="text-slate-500 hover:text-white">
                  <X className="size-5" />
                </button>
              </div>
              {editProfileError && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 mb-4">
                  <p className="text-red-400 text-xs">{editProfileError}</p>
                </div>
              )}
              <form onSubmit={handleEditProfile} className="space-y-4">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-20 w-20 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center text-[#ffae1f] font-bold text-2xl">
                    {editProfileData.avatar_url ? (
                      <img src={editProfileData.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      editProfileData.full_name?.charAt(0).toUpperCase() || '?'
                    )}
                  </div>
                  <label className="cursor-pointer text-xs font-bold text-[#ffae1f] hover:text-[#ffae1f]/80 transition-colors">
                    Upload Photo
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadAvatar} />
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Full Name</label>
                  <input type="text" value={editProfileData.full_name} onChange={e => setEditProfileData(p => ({...p, full_name: e.target.value}))} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Username</label>
                  <input type="text" value={editProfileData.username} onChange={e => setEditProfileData(p => ({...p, username: e.target.value}))} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm" placeholder="@username" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-3 text-slate-400 text-sm font-bold shrink-0">
                      <img src="https://flagcdn.com/w20/tz.png" alt="" className="h-4 w-5 object-cover rounded" />
                      +255
                    </div>
                    <input type="text" value={editProfileData.phone_number} onChange={e => setEditProfileData(p => ({...p, phone_number: e.target.value}))} className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm" placeholder="712345678" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Area of Interest</label>
                  <select value={editProfileData.interest_area} onChange={e => setEditProfileData(p => ({...p, interest_area: e.target.value}))} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm">
                    <option value="">Select interest...</option>
                    <option value="innovator">Innovator</option>
                    <option value="investor">Investor</option>
                    <option value="community">Community</option>
                    <option value="career">Career</option>
                    <option value="general">General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Bio</label>
                  <textarea value={editProfileData.bio} onChange={e => setEditProfileData(p => ({...p, bio: e.target.value}))} rows={3} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsEditProfileOpen(false)} className="flex-1 bg-slate-800 text-slate-300 font-bold py-3 rounded-xl hover:bg-slate-700 transition-all text-sm">Cancel</button>
                  <button type="submit" disabled={editProfileLoading} className="flex-1 bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all text-sm disabled:opacity-50">
                    {editProfileLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {isSignOutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsSignOutOpen(false)} />
          <div className="relative bg-[#0d1117] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-8">
            <div className="flex justify-center mb-6">
              <div className="w-48 h-48">
                <Lottie animationData={questionMarkAnimation} loop={true} />
              </div>
            </div>
            <p className="text-base text-slate-400 mb-8 text-center">Are you sure you want to sign out?</p>
            <div className="flex gap-4">
              <button onClick={() => setIsSignOutOpen(false)} className="flex-1 bg-slate-800 text-slate-300 font-bold py-4 rounded-xl hover:bg-slate-700 transition-all text-base">Cancel</button>
              <button onClick={handleSignOut} className="flex-1 bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] text-white font-bold py-4 rounded-xl hover:opacity-90 transition-all text-base">Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const renderMenuItem = (item: MenuItem, setCurrentPage: (page: string) => void, currentPage: string) => {
  const isActive = item.url === currentPage || (item.items && item.items.some(sub => sub.url === currentPage));

  if (item.items) {
    return (
      <NavigationMenuItem key={item.title}>
        <NavigationMenuTrigger className={`bg-transparent hover:bg-slate-800 data-[state=open]:bg-slate-800 transition-colors ${isActive ? 'text-[#ffae1f] font-bold' : 'text-slate-300 hover:text-[#ffae1f]'}`}>
          {item.title}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="w-80 p-3 bg-slate-800 rounded-lg shadow-2xl transition-all duration-300">
            <NavigationMenuLink>
              {item.items.map((subItem) => (
                <li key={subItem.title}>
                  <button
                    className={`flex w-full select-none gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-slate-700 hover:text-[#ffae1f] text-left ${currentPage === subItem.url ? 'bg-slate-700 text-[#ffae1f] font-bold' : 'text-slate-300'}`}
                    onClick={() => setCurrentPage(subItem.url)}
                  >
                    {subItem.icon}
                    <div>
                      <div className="text-sm font-semibold">
                        {subItem.title}
                      </div>
                      {subItem.description && (
                        <p className="text-xs leading-snug text-slate-400 mt-1">
                          {subItem.description}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </NavigationMenuLink>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  return (
    <button
      key={item.title}
      className={`group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:text-[#ffae1f] ${currentPage === item.url ? 'text-[#ffae1f] font-bold' : 'text-slate-400'}`}
      onClick={() => setCurrentPage(item.url)}
    >
      {item.title}
    </button>
  );
};

const renderMobileMenuItem = (item: MenuItem, setCurrentPage: (page: string) => void, currentPage: string) => {
  const isActive = item.url === currentPage || (item.items && item.items.some(sub => sub.url === currentPage));

  if (item.items) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className={`py-2 px-0 font-semibold hover:no-underline hover:text-[#ffae1f] ${isActive ? 'text-[#ffae1f]' : 'text-slate-200'}`}>
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2 ml-4 border-l border-slate-800">
          {item.items.map((subItem) => (
            <button
              key={subItem.title}
              className={`flex w-full select-none gap-4 rounded-md p-3 leading-none outline-none transition-colors hover:text-[#ffae1f] text-left ${currentPage === subItem.url ? 'text-[#ffae1f] font-bold bg-slate-800' : 'text-slate-300'}`}
              onClick={() => setCurrentPage(subItem.url)}
            >
              {subItem.icon}
              <div>
                <div className="text-sm font-semibold">{subItem.title}</div>
                {subItem.description && (
                  <p className="text-xs leading-snug text-slate-400 mt-1">{subItem.description}</p>
                )}
              </div>
            </button>
          ))}
        </AccordionContent>
      </AccordionItem>
    );
  }

  return (
    <SheetClose asChild>
      <button
        key={item.title}
        onClick={() => setCurrentPage(item.url)}
        className={`font-semibold hover:text-[#ffae1f] text-left py-2 ${currentPage === item.url ? 'text-[#ffae1f]' : 'text-slate-200'}`}
      >
        {item.title}
      </button>
    </SheetClose>
  );
};

export { Navbar1 };
