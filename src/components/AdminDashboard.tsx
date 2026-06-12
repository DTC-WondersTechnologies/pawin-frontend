import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Animated from './Animated';
import { 
  Mail, Users, CheckCircle, Clock, Trash2, 
  ChevronRight, LayoutDashboard, Settings, 
  LogOut, Bell, Search, Filter, Home,
  FileText, Activity, ShieldCheck, List, Image, Video,
  Calendar, MapPin, Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'applications' | 'messages' | 'users' | 'logs' | 'settings' | 'media' | 'events'>('applications');
  const [applications, setApplications] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [siteContent, setSiteContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const response = await api.verifyToken();
      if (response.data && response.data.role === 'admin') {
        setUser(response.data);
        setAuthChecked(true);
      } else {
        await api.logout();
        navigate('/admin-login');
      }
    };
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    if (authChecked) {
      fetchData();
    }
  }, [activeTab, authChecked]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [appsRes, msgsRes, usersRes, eventsRes] = await Promise.all([
        api.getApplications(),
        api.getContactMessages(),
        api.getUsers(),
        api.getEvents()
      ]);

      setApplications(appsRes.data || []);
      setMessages(msgsRes.data || []);
      setUsers(usersRes.data || []);
      setEvents(eventsRes.data || []);

      if (activeTab === 'logs') {
        const logsRes = await api.getLogs();
        setLogs(logsRes.data || []);
      }

      // Always fetch siteContent for media tab to show previews
      const mediaRes = await api.getMedia();
      setSiteContent(mediaRes.data || []);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to backend');
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    let image_url = null;
    const fileInput = form.elements.namedItem('image_file') as HTMLInputElement;
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
      const uploadResp = await api.uploadFile(fileInput.files[0]);
      if (uploadResp.error) {
        alert("Failed to upload image: " + uploadResp.error);
        return;
      }
      image_url = uploadResp.data.url;
    }

    const eventData = {
      title: formData.get('title') as string,
      event_date: formData.get('event_date') as string,
      event_time: formData.get('event_time') as string,
      location_name: formData.get('location_name') as string,
      venue: formData.get('venue') as string,
      maps_url: formData.get('maps_url') as string,
      description: formData.get('description') as string,
      image_url: image_url
    };

    try {
      if (editingEventId) {
        const { error } = await api.updateEvent(editingEventId, eventData);
        if (error) throw new Error(error);
        await api.submitLog(user?.email || 'unknown', `Updated event: ${eventData.title}`, 'success');
        alert('Event updated successfully!');
        setEditingEventId(null);
      } else {
        const { error } = await api.submitEvent(eventData);
        if (error) throw new Error(error);
        await api.submitLog(user?.email || 'unknown', `Created event: ${eventData.title}`, 'success');
        alert('Event created successfully!');
      }
      form.reset();
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : `Failed to ${editingEventId ? 'update' : 'create'} event`);
      await api.submitLog(user?.email || 'unknown', `Failed to ${editingEventId ? 'update' : 'create'} event`, 'failure');
    }
  };

  const handleEditEvent = (event: any) => {
    setEditingEventId(event.id);
    const form = document.getElementById('event-form') as HTMLFormElement;
    if (form) {
      (form.elements.namedItem('title') as HTMLInputElement).value = event.title;
      (form.elements.namedItem('event_date') as HTMLInputElement).value = event.event_date;
      (form.elements.namedItem('event_time') as HTMLInputElement).value = event.event_time;
      (form.elements.namedItem('location_name') as HTMLInputElement).value = event.location_name;
      (form.elements.namedItem('venue') as HTMLInputElement).value = event.venue || '';
      (form.elements.namedItem('maps_url') as HTMLInputElement).value = event.maps_url || '';
      (form.elements.namedItem('description') as HTMLTextAreaElement).value = event.description || '';
      form.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const cancelEditEvent = () => {
    setEditingEventId(null);
    const form = document.getElementById('event-form') as HTMLFormElement;
    if (form) form.reset();
  };

  const updateSiteContent = async (id: string, value: string) => {
    try {
      const { error } = await api.updateMedia(id, value);
      if (error) throw new Error(error);
      
      await api.submitLog(user?.email || 'unknown', `Updated site content: ${id}`, 'success');
      alert('Content updated successfully!');
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const deleteItem = async (id: string | number, table: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      let error;
      if (table === 'applications') error = (await api.deleteApplication(id as number)).error;
      else if (table === 'contact_messages') error = (await api.deleteMessage(id as number)).error;
      else if (table === 'events') error = (await api.deleteEvent(id as number)).error;

      if (error) throw new Error(error);
      
      await api.submitLog(user?.email || 'unknown', `Deleted record ${id} from ${table}`, 'success');
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleSignOut = async () => {
    await api.submitLog(user?.email || 'unknown', 'Admin Logged Out', 'success');
    await api.logout();
    navigate('/');
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ffae1f]"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0c10] text-slate-300 font-sans">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed w-64 bg-[#0d1117] border-r border-slate-800 flex flex-col h-full z-40 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-[#ffae1f] to-[#fe4f51] rounded-lg flex items-center justify-center">
            <ShieldCheck className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">PAWIN <span className="text-[#ffae1f]">Admin</span></span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 px-4 mb-4">Operations</p>
          
          <button 
            onClick={() => setActiveTab('applications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'applications' ? 'bg-[#ffae1f]/10 text-[#ffae1f]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <LayoutDashboard className={`size-5 ${activeTab === 'applications' ? 'text-[#ffae1f]' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Dashboard</span>
          </button>

          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'users' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <Users className={`size-5 ${activeTab === 'users' ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Users</span>
          </button>

          <button 
            onClick={() => setActiveTab('messages')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'messages' ? 'bg-[#fe4f51]/10 text-[#fe4f51]' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <Mail className={`size-5 ${activeTab === 'messages' ? 'text-[#fe4f51]' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Inquiries</span>
          </button>

          <button 
            onClick={() => setActiveTab('media')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'media' ? 'bg-amber-500/10 text-amber-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <Image className={`size-5 ${activeTab === 'media' ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Media Center</span>
          </button>

          <button 
            onClick={() => setActiveTab('events')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'events' ? 'bg-purple-500/10 text-purple-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <Calendar className={`size-5 ${activeTab === 'events' ? 'text-purple-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Events</span>
          </button>

          <div className="pt-8">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 px-4 mb-4">Security</p>
            <button 
              onClick={() => setActiveTab('logs')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'logs' ? 'bg-emerald-500/10 text-emerald-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
            >
              <List className={`size-5 ${activeTab === 'logs' ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="font-semibold text-sm">Audit Logs</span>
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'settings' ? 'bg-slate-800/80 text-white border border-slate-700' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
            >
              <Settings className={`size-5 ${activeTab === 'settings' ? 'text-[#ffae1f]' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="font-semibold text-sm">Settings</span>
            </button>
          </div>

          <div className="pt-8">
            <button onClick={() => navigate('/')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800/50 text-slate-400 hover:text-white transition-all group">
              <Home className="size-5 text-slate-500 group-hover:text-slate-300" />
              <span className="font-semibold text-sm">Back to Site</span>
            </button>
          </div>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800/50">
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all group"
          >
            <LogOut className="size-5 text-slate-500 group-hover:text-red-400" />
            <span className="font-bold text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-0 md:ml-64 min-h-screen">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-[#0d1117]/80 backdrop-blur-md sticky top-0 z-10 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-slate-400 hover:text-white transition-all">
              <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-4 bg-slate-900/50 px-3 md:px-4 py-2 rounded-xl border border-slate-800 w-full max-w-[200px] md:w-96 transition-all focus-within:border-[#ffae1f]/50">
              <Search className="size-4 text-slate-500 shrink-0" />
              <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none text-sm w-full text-slate-300 placeholder:text-slate-600" />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-white transition-all relative">
              <Bell className="size-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#fe4f51] rounded-full border-2 border-[#0d1117]"></span>
            </button>
            <div className="h-8 w-px bg-slate-800"></div>
            <div className="flex items-center gap-3 pl-2 relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[#ffae1f] text-sm hover:border-[#ffae1f]/50 transition-all shadow-lg"
              >
                {user?.profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'A'}
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-[#0d1117] border border-slate-800 rounded-2xl shadow-2xl z-50 p-2"
                    >
                      <div className="p-4 border-b border-slate-800/50 mb-2 bg-slate-900/50 rounded-t-xl">
                        <p className="text-sm font-bold text-white truncate">
                          {user?.profile?.full_name || "Administrator"}
                        </p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest truncate mt-1">
                          {user?.email}
                        </p>
                      </div>
                      
                      <button 
                        onClick={() => { navigate('/'); setIsProfileOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all group"
                      >
                        <Home className="size-4 text-slate-600 group-hover:text-[#ffae1f]" />
                        Back to Website
                      </button>

                      <button 
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/10 rounded-xl transition-all group"
                      >
                        <LogOut className="size-4 opacity-70" />
                        Log Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 md:p-8">
          {/* Stats Overview - Only visible on Dashboard */}
          {activeTab === 'applications' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <StatCard 
                title="Total Applications" 
                value={applications.length} 
                icon={<LayoutDashboard className="size-6" />}
                color="text-[#ffae1f]"
                bgColor="bg-[#ffae1f]/10"
              />
              <StatCard 
                title="Registered Users" 
                value={users.length} 
                icon={<Users className="size-6" />}
                color="text-blue-400"
                bgColor="bg-blue-500/10"
              />
              <StatCard 
                title="Support Inquiries" 
                value={messages.length} 
                icon={<Mail className="size-6" />}
                color="text-[#fe4f51]"
                bgColor="bg-[#fe4f51]/10"
              />
              <StatCard 
                title="System Health" 
                value="Stable" 
                icon={<Activity className="size-6" />}
                color="text-emerald-400"
                bgColor="bg-emerald-500/10"
              />
            </div>
          )}

          <div className="flex items-center justify-between mb-8">
            <Animated>
              <div className="flex items-center gap-3 mb-1">
                {activeTab === 'applications' ? <LayoutDashboard className="size-5 text-[#ffae1f]" /> : 
                 activeTab === 'users' ? <Users className="size-5 text-blue-400" /> : 
                 activeTab === 'messages' ? <Mail className="size-5 text-[#fe4f51]" /> : 
                 activeTab === 'events' ? <Calendar className="size-5 text-purple-400" /> :
                 activeTab === 'logs' ? <List className="size-5 text-emerald-400" /> : 
                 <Settings className="size-5 text-[#ffae1f]" />}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">
                  {activeTab === 'applications' ? 'Command Center' : 
                   activeTab === 'users' ? 'User Directory' : 
                   activeTab === 'messages' ? 'Support Desk' : 
                   activeTab === 'events' ? 'Event Management' :
                   activeTab === 'logs' ? 'Security Audit' : 
                   activeTab === 'media' ? 'Media Center' : 'Platform Settings'}
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  {activeTab === 'applications' ? 'Overview of all innovator and investor applications' : 
                   activeTab === 'users' ? 'Manage global PAWIN member accounts and roles' : 
                   activeTab === 'messages' ? 'Review and respond to platform inquiries' : 
                   activeTab === 'events' ? 'Create and manage community meetups and events' :
                   activeTab === 'logs' ? 'Monitor system actions and security events' : 
                   activeTab === 'media' ? 'Manage homepage video and images' : 'Configure platform-wide administrative controls'}
                </p>
              </div>            </Animated>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={fetchData}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all"
              >
                Refresh Data
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 mb-8 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 text-slate-600">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ffae1f] mb-4"></div>
              <p className="text-sm font-medium tracking-widest uppercase">Syncing...</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {/* Applications Tab */}
              {activeTab === 'applications' && (
                applications.length > 0 ? (
                  applications.map((app, idx) => (
                    <Animated key={app.id} delay={idx * 50} className="bg-[#0d1117] border border-slate-800/50 rounded-2xl p-6 transition-all group">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-[#ffae1f] text-[10px] font-bold uppercase mb-1">{app.interest_type}</p>
                          <h3 className="text-lg font-bold text-white">{app.full_name}</h3>
                          <p className="text-slate-500 text-sm">{app.email}</p>
                        </div>
                        <button onClick={() => deleteItem(app.id, 'applications')} className="p-2 text-slate-600 hover:text-red-400">
                          <Trash2 className="size-5" />
                        </button>
                      </div>
                    </Animated>
                  ))
                ) : <EmptyState icon={<LayoutDashboard className="size-16" />} />
              )}

              {/* Users Tab */}
              {activeTab === 'users' && (
                users.length > 0 ? (
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-slate-900/50 border-b border-slate-800">
                          <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">User</th>
                          <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">Role</th>
                          <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">Joined</th>
                          <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-all">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-blue-400 font-bold text-xs uppercase">
                                  {u.profile?.full_name?.charAt(0) || u.email?.charAt(0) || 'U'}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-white">{u.profile?.full_name || 'Anonymous'}</p>
                                  <p className="text-xs text-slate-500">{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="bg-blue-500/10 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-500/10">
                                {u.role || 'Member'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-500">
                              {new Date(u.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <button className="text-slate-500 hover:text-white transition-all">
                                <Settings className="size-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyState icon={<Users className="size-16" />} text="No profiles found. Sign up some users!" />
              )}

              {/* Messages Tab */}
              {activeTab === 'messages' && (
                messages.length > 0 ? (
                  messages.map((msg) => (
                    <Animated key={msg.id} className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="text-white font-bold mb-1">{msg.subject}</h3>
                          <p className="text-slate-400 text-sm mb-2">{msg.message}</p>
                          <p className="text-slate-600 text-xs">From: {msg.full_name} ({msg.email})</p>
                        </div>
                        <button onClick={() => deleteItem(msg.id, 'contact_messages')} className="text-slate-700 hover:text-red-400">
                          <Trash2 className="size-5" />
                        </button>
                      </div>
                    </Animated>
                  ))
                ) : <EmptyState icon={<Mail className="size-16" />} />
              )}

              {/* Logs Tab */}
              {activeTab === 'logs' && (
                logs.length > 0 ? (
                  <div className="space-y-3">
                    {logs.map((log) => (
                      <div key={log.id} className="flex items-center gap-4 bg-slate-900/30 p-4 rounded-xl border border-slate-800/50">
                        <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-500' : log.status === 'failure' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                        <div className="flex-1">
                          <p className="text-sm text-slate-300"><span className="text-white font-bold">{log.user_email}</span> {log.action}</p>
                          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">{new Date(log.created_at).toLocaleString()}</p>
                        </div>
                        <span className="text-[10px] bg-slate-800 text-slate-500 px-2 py-0.5 rounded font-bold uppercase">{log.status}</span>
                      </div>
                    ))}
                  </div>
                ) : <EmptyState icon={<List className="size-16" />} text="System logs are clean" />
              )}

               {/* Events Tab */}
              {activeTab === 'events' && (
                <div className="grid gap-8">
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Plus className="size-5 text-purple-400" /> {editingEventId ? 'Edit Event' : 'Create New Event'}
                      </h3>
                      {editingEventId && (
                        <button onClick={cancelEditEvent} className="text-sm text-slate-500 hover:text-slate-300">
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form id="event-form" onSubmit={addEvent} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Event Title</label>
                        <input name="title" required type="text" placeholder="e.g. Networking Mixer" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
                          <input name="event_date" required type="date" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Time</label>
                          <input name="event_time" required type="text" placeholder="e.g. 02:00 PM" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Location Name</label>
                        <input name="location_name" required type="text" placeholder="e.g. Letisia Tower" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Venue</label>
                        <input name="venue" type="text" placeholder="e.g. Venue CH2" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Google Maps URL</label>
                        <input name="maps_url" type="url" placeholder="https://goo.gl/maps/..." className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Event Image</label>
                        <input name="image_file" type="file" accept="image/*" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                        <textarea name="description" rows={3} placeholder="Describe the event..." className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="md:col-span-2 flex justify-end">
                        <button type="submit" className="bg-purple-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-purple-600 transition-all flex items-center gap-2">
                          <Plus className="size-4" /> {editingEventId ? 'Update Event' : 'Create Event'}
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6">Existing Events</h3>
                    <div className="space-y-4">
                      {events.length > 0 ? (
                        events.map((event) => (
                          <div key={event.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-800 hover:border-slate-700 transition-all gap-3">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center text-purple-400">
                                <Calendar className="size-6" />
                              </div>
                              <div>
                                <h4 className="text-white font-bold">{event.title}</h4>
                                <p className="text-xs text-slate-500">{new Date(event.event_date).toLocaleDateString()} at {event.event_time} • {event.location_name}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => handleEditEvent(event)} className="text-slate-600 hover:text-blue-400 p-2 transition-colors">
                                <FileText className="size-5" />
                              </button>
                              <button onClick={() => deleteItem(event.id, 'events')} className="text-slate-600 hover:text-red-400 p-2 transition-colors">
                                <Trash2 className="size-5" />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <EmptyState icon={<Calendar className="size-12" />} text="No events scheduled" />
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Media Tab */}
              {activeTab === 'media' && (
                <div className="grid gap-6 max-w-5xl">
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Video className="size-5 text-[#ffae1f]" /> Homepage Video
                    </h3>
                    {/* Current video preview */}
                    {(() => {
                      const currentVideo = siteContent.find((d: any) => d.id === 'promo_video_url');
                      return currentVideo?.content_value ? (
                        <div className="mb-4 p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Current Video</p>
                          <video src={currentVideo.content_value} controls className="w-full max-h-48 rounded-lg object-cover" />
                        </div>
                      ) : null;
                    })()}
                    <div className="flex gap-4">
                      <input 
                        id="promo_video_file"
                        type="file" 
                        accept="video/*"
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50" 
                      />
                      <button 
                        onClick={async () => {
                          const fileInput = document.getElementById('promo_video_file') as HTMLInputElement;
                          if (fileInput.files && fileInput.files.length > 0) {
                            const uploadResp = await api.uploadFile(fileInput.files[0]);
                            if (uploadResp.error) { alert(uploadResp.error); return; }
                            updateSiteContent('promo_video_url', uploadResp.data.url);
                          } else {
                            alert("Please select a file first");
                          }
                        }}
                        className="bg-[#ffae1f] text-slate-950 px-6 py-3 rounded-xl font-bold hover:bg-[#ffbe4d] transition-all"
                      >
                        Upload Video
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Image className="size-5 text-blue-400" /> Featured Innovation Cards
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {[1, 2, 3, 4, 5, 6].map((num) => {
                        const currentImage = siteContent.find((d: any) => d.id === `innovation_${num}_image`);
                        return (
                          <div key={num} className="space-y-3 bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Card #{num} Image</label>
                            {/* Current image preview */}
                            {currentImage?.content_value ? (
                              <div className="relative rounded-xl overflow-hidden h-32 bg-slate-900 border border-slate-800">
                                <img 
                                  src={currentImage.content_value} 
                                  alt={`Card ${num}`} 
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80">
                                  <p className="text-[9px] text-emerald-400 font-bold">✓ Image Uploaded</p>
                                </div>
                              </div>
                            ) : (
                              <div className="h-32 rounded-xl bg-slate-900 border border-dashed border-slate-700 flex items-center justify-center">
                                <p className="text-slate-600 text-xs">No image yet</p>
                              </div>
                            )}
                            <div className="flex gap-3">
                              <input 
                                id={`innovation_${num}_file`}
                                type="file" 
                                accept="image/*"
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-blue-500/50" 
                              />
                              <button 
                                onClick={async () => {
                                  const fileInput = document.getElementById(`innovation_${num}_file`) as HTMLInputElement;
                                  if (fileInput.files && fileInput.files.length > 0) {
                                    const uploadResp = await api.uploadFile(fileInput.files[0]);
                                    if (uploadResp.error) { alert(uploadResp.error); return; }
                                    updateSiteContent(`innovation_${num}_image`, uploadResp.data.url);
                                  } else {
                                    alert("Please select a file first");
                                  }
                                }}
                                className="bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-600 transition-all"
                              >
                                Upload
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}


              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="grid gap-6 max-w-4xl">
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Settings className="size-5 text-[#ffae1f]" /> General Configuration
                    </h3>
                    <div className="space-y-6">
                      <div className="grid gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Platform Name</label>
                        <input type="text" defaultValue="PAWIN Platform" className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50" />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Support Email</label>
                        <input type="email" defaultValue="support@pawinplc.com" className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <ShieldCheck className="size-5 text-blue-400" /> Security & Authentication
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <div>
                          <p className="text-sm font-bold text-white">Two-Factor Authentication</p>
                          <p className="text-xs text-slate-500">Require 2FA for all administrator accounts</p>
                        </div>
                        <div className="w-12 h-6 bg-slate-800 rounded-full relative">
                          <div className="absolute left-1 top-1 w-4 h-4 bg-slate-600 rounded-full"></div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <div>
                          <p className="text-sm font-bold text-white">Public Registration</p>
                          <p className="text-xs text-slate-500">Allow new users to sign up without invitation</p>
                        </div>
                        <div className="w-12 h-6 bg-[#ffae1f]/20 rounded-full relative border border-[#ffae1f]/30">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-[#ffae1f] rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, bgColor }: { title: string, value: string | number, icon: React.ReactNode, color: string, bgColor: string }) => (
  <Animated className={`bg-[#0d1117] border border-slate-800 p-6 rounded-[2rem] shadow-xl hover:border-slate-700 transition-all`}>
    <div className="flex items-center gap-4">
      <div className={`p-3 rounded-2xl ${bgColor} ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-1">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  </Animated>
);

const EmptyState = ({ icon, text = "Nothing here yet" }: { icon: React.ReactNode, text?: string }) => (
  <div className="text-center py-32 text-slate-700 border-2 border-dashed border-slate-800/50 rounded-3xl">
    <div className="opacity-10 mb-4 flex justify-center">{icon}</div>
    <p className="text-sm font-medium">{text}</p>
  </div>
);

export default AdminDashboard;
