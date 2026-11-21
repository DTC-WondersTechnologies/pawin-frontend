import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import Animated from './Animated';
import { 
  Mail, Users, CheckCircle, Clock, Trash2, 
  ChevronRight, LayoutDashboard, Settings, 
  LogOut, Bell, Search, Filter, Home,
  FileText, Activity, ShieldCheck, List, Image, Video,
  Calendar, MapPin, Plus, Loader2, Target, Eye, EyeOff,
  TrendingUp, Star, BookOpen, Save, Pencil, UserPlus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import FileDrop from './ui/file-drop';

type AdminTab =
  | 'applications' | 'messages' | 'users' | 'logs' | 'settings' | 'media'
  | 'events' | 'current_trajectory' | 'community_reviews' | 'programs'
  | 'notifications' | 'legal' | 'playground';

type Dataset = 'applications' | 'messages' | 'users' | 'events' | 'logs' | 'moments' | 'siteContent';

// Only the datasets each tab actually renders.
const TAB_DATASETS: Record<AdminTab, Dataset[]> = {
  applications: ['applications', 'messages', 'users', 'events'],
  programs: ['applications'],
  messages: ['messages'],
  users: ['users'],
  events: ['events'],
  logs: ['logs'],
  media: ['siteContent', 'moments'],
  current_trajectory: ['siteContent'],
  community_reviews: ['siteContent'],
  legal: ['siteContent'],
  settings: ['siteContent'],
  notifications: [],
  playground: [],
};

interface SiteFieldProps {
  id?: string;
  contentId: string;
  serverValue?: string;
  onSave: (id: string, value: string) => void;
  multiline?: boolean;
  inputType?: string;
  rows?: number;
  placeholder?: string;
  className?: string;
  saveOnChange?: boolean;
  debounceMs?: number;
  saveSignal?: number;
}

/**
 * Controlled editor for a single `site_content` key.
 * Keeps the value local while typing, saves on blur (or debounced on change),
 * and re-syncs only when the server value changes externally (upload, delete).
 */
const SiteField: React.FC<SiteFieldProps> = ({
  id,
  contentId,
  serverValue = '',
  onSave,
  multiline = false,
  inputType = 'text',
  rows = 3,
  placeholder,
  className,
  saveOnChange = false,
  debounceMs = 700,
  saveSignal = 0,
}) => {
  const [value, setValue] = useState(serverValue);
  const valueRef = useRef(serverValue);
  const savedRef = useRef(serverValue);
  const timerRef = useRef<number | null>(null);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;

  useEffect(() => {
    const next = serverValue ?? '';
    // Only pull in external changes; never clobber what the user is typing.
    if (next !== savedRef.current) {
      savedRef.current = next;
      valueRef.current = next;
      setValue(next);
    }
  }, [serverValue]);

  const commit = (v: string) => {
    if (v === savedRef.current) return;
    savedRef.current = v;
    onSaveRef.current(contentId, v);
  };

  const change = (v: string) => {
    valueRef.current = v;
    setValue(v);
    if (!saveOnChange) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      commit(valueRef.current);
    }, debounceMs);
  };

  const flush = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    commit(valueRef.current);
  };

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  // Flush pending edits when the global Save button is pressed.
  useEffect(() => {
    if (saveSignal > 0) flush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveSignal]);

  const shared = {
    id,
    value,
    placeholder,
    className,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(e.target.value),
    onBlur: flush,
  };

  return multiline ? <textarea rows={rows} {...shared} /> : <input type={inputType} {...shared} />;
};

/**
 * Password strength meter driven by the platform password policy:
 * minimum 8 characters, and a mix of letters, numbers, and symbols.
 */
const PasswordStrength: React.FC<{ password: string }> = ({ password }) => {
  if (!password) return null;

  const checks = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Contains a letter', met: /[a-zA-Z]/.test(password) },
    { label: 'Contains a number', met: /[0-9]/.test(password) },
    { label: 'Contains a symbol', met: /[^a-zA-Z0-9]/.test(password) },
  ];
  const metCount = checks.filter((c) => c.met).length;

  // index 0..4 mapped to strength level
  const levels = [
    { label: 'Very weak', bar: 'bg-red-500', text: 'text-red-400' },
    { label: 'Weak', bar: 'bg-red-500', text: 'text-red-400' },
    { label: 'Fair', bar: 'bg-orange-500', text: 'text-orange-400' },
    { label: 'Good', bar: 'bg-yellow-500', text: 'text-yellow-400' },
    { label: 'Strong', bar: 'bg-emerald-500', text: 'text-emerald-400' },
  ];
  const level = levels[metCount];

  return (
    <div className="mt-3">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${i < metCount ? level.bar : 'bg-slate-700'}`}
          />
        ))}
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        <span className={`text-xs font-semibold ${level.text}`}>{level.label}</span>
        <span className="text-[11px] text-slate-500">{metCount}/4 requirements</span>
      </div>
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
        {checks.map((c) => (
          <li
            key={c.label}
            className={`flex items-center gap-1.5 text-[11px] ${c.met ? 'text-emerald-400' : 'text-slate-500'}`}
          >
            <span className="font-bold">{c.met ? '✓' : '○'}</span>
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'applications' | 'messages' | 'users' | 'logs' | 'settings' | 'media' | 'events' | 'current_trajectory' | 'community_reviews' | 'programs' | 'notifications' | 'legal'>('applications');
  const [applications, setApplications] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [siteContent, setSiteContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [saveSignal, setSaveSignal] = useState(0);
  const [savingAll, setSavingAll] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pwdCurrent, setPwdCurrent] = useState('');
  const [pwdNew, setPwdNew] = useState('');
  const [pwdConfirm, setPwdConfirm] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [userModal, setUserModal] = useState<{ mode: 'create' | 'edit'; id?: string } | null>(null);
  const [savingUser, setSavingUser] = useState(false);
  const [userForm, setUserForm] = useState({
    full_name: '',
    email: '',
    username: '',
    role: 'member',
    password: '',
    is_active: true,
  });
  const hasLoadedRef = useRef(false);
  const fetchSeqRef = useRef(0);
  const loadedTabsRef = useRef<Set<string>>(new Set());
  const [user, setUser] = useState<any>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moments, setMoments] = useState<any[]>([]);
  const [lightboxMoment, setLightboxMoment] = useState<any>(null);
  const [heroPreview, setHeroPreview] = useState(false);
  const [heroPreviewIndex, setHeroPreviewIndex] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<{ type: string; num: number } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };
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
    if (!authChecked) return;
    const firstLoad = !hasLoadedRef.current;
    if (firstLoad || !loadedTabsRef.current.has(activeTab)) {
      fetchData(firstLoad);
    }
    hasLoadedRef.current = true;
  }, [activeTab, authChecked]);

  useEffect(() => {
    if (!heroPreview) { setHeroPreviewIndex(0); return; }
    const heroImgs = siteContent.filter((d: any) => d.id?.startsWith('hero_image_') && d.content_value);
    if (heroImgs.length < 2) return;
    const interval = setInterval(() => {
      setHeroPreviewIndex((prev) => (prev + 1) % heroImgs.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroPreview, siteContent]);

  // Lazy per-tab data loading: each tab only fetches what it renders.
  const fetchDataset = async (dataset: Dataset): Promise<any[]> => {
    switch (dataset) {
      case 'applications': return (await api.getApplications()).data || [];
      case 'messages': return (await api.getContactMessages()).data || [];
      case 'users': return (await api.getUsers()).data || [];
      case 'events': return (await api.getEvents()).data || [];
      case 'logs': return (await api.getLogs()).data || [];
      case 'moments': return (await api.getAdminMoments()).data || [];
      case 'siteContent': return (await api.getMedia()).data || [];
    }
  };

  const applyDataset = (dataset: Dataset, data: any[]) => {
    switch (dataset) {
      case 'applications': setApplications(data); break;
      case 'messages': setMessages(data); break;
      case 'users': setUsers(data); break;
      case 'events': setEvents(data); break;
      case 'logs': setLogs(data); break;
      case 'moments': setMoments(data); break;
      case 'siteContent': setSiteContent(data); break;
    }
  };

  const fetchData = async (showLoader = false) => {
    const seq = ++fetchSeqRef.current;
    const tab = activeTab as AdminTab;
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const datasets = TAB_DATASETS[tab] || [];
      await Promise.all(
        datasets.map(async (dataset) => {
          const data = await fetchDataset(dataset);
          if (seq !== fetchSeqRef.current) return;
          applyDataset(dataset, data);
        })
      );
      if (seq === fetchSeqRef.current) loadedTabsRef.current.add(tab);
    } catch (err) {
      if (seq === fetchSeqRef.current) {
        loadedTabsRef.current.delete(tab);
        setError(err instanceof Error ? err.message : 'Failed to connect to backend');
      }
    } finally {
      if (seq === fetchSeqRef.current) setLoading(false);
    }
  };

  // Lightweight refresh for site_content only — never unmounts the page.
  const refreshSiteContent = async () => {
    try {
      const mediaRes = await api.getMedia();
      setSiteContent(mediaRes.data || []);
    } catch {
      // Non-fatal: the optimistic local state remains visible.
    }
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    let image_url = null;
    const fileInput = form.elements.namedItem('image_file') as HTMLInputElement;
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
      setUploading('event');
      const uploadResp = await api.uploadFile(fileInput.files[0]);
      if (uploadResp.error) {
        showToast("Failed to upload image: " + uploadResp.error, 'error');
        setUploading(null);
        return;
      }
      image_url = uploadResp.data.url;
      setUploading(null);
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
        showToast('Event updated successfully!');
        setEditingEventId(null);
      } else {
        const { error } = await api.submitEvent(eventData);
        if (error) throw new Error(error);
        await api.submitLog(user?.email || 'unknown', `Created event: ${eventData.title}`, 'success');
        showToast('Event created successfully!');
      }
      form.reset();
      fetchData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Failed to ${editingEventId ? 'update' : 'create'} event`, 'error');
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

  const applySiteContentValue = (id: string, value: string) => {
    setSiteContent((prev: any[]) => {
      const exists = prev.some((d: any) => d.id === id);
      return exists
        ? prev.map((d: any) => (d.id === id ? { ...d, content_value: value } : d))
        : [...prev, { id, content_value: value }];
    });
  };

  const updateSiteContent = async (id: string, value: string, opts?: { silent?: boolean }) => {
    // Optimistic update: the UI reflects the change immediately, no refetch/unmount.
    applySiteContentValue(id, value);
    try {
      const { error } = await api.updateMedia(id, value);
      if (error) throw new Error(error);
      // Re-apply in case an in-flight full fetch overwrote the optimistic value.
      applySiteContentValue(id, value);
      if (!opts?.silent) {
        api.submitLog(user?.email || 'unknown', `Updated site content: ${id}`, 'success').catch(() => {});
        showToast('Content updated successfully!');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
      refreshSiteContent();
    }
  };

  const deleteSiteContent = async (id: string) => {
    if (!window.confirm(`Remove this media?`)) return;
    setSiteContent((prev: any[]) => prev.filter((d: any) => d.id !== id));
    try {
      const { error } = await api.deleteMedia(id);
      if (error) throw new Error(error);
      api.submitLog(user?.email || 'unknown', `Deleted site content: ${id}`, 'success').catch(() => {});
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
      refreshSiteContent();
    }
  };

  // Remove several related keys with a single confirmation and a single refresh.
  const deleteSiteContentKeys = async (ids: string[], confirmMessage?: string) => {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    const present = ids.filter((id) => siteContent.some((d: any) => d.id === id));
    if (present.length === 0) return;
    setSiteContent((prev: any[]) => prev.filter((d: any) => !present.includes(d.id)));
    const failures: string[] = [];
    for (const id of present) {
      try {
        const { error } = await api.deleteMedia(id);
        if (error) failures.push(id);
      } catch {
        failures.push(id);
      }
    }
    if (failures.length > 0) {
      showToast(`Could not remove: ${failures.join(', ')}`, 'error');
      refreshSiteContent();
    } else {
      api.submitLog(user?.email || 'unknown', `Deleted site content: ${present.join(', ')}`, 'success').catch(() => {});
    }
  };

  // Add several related keys in one batch (single toast, single optimistic update).
  const addSiteContentEntries = async (entries: Record<string, string>, label: string) => {
    setSiteContent((prev: any[]) => [
      ...prev,
      ...Object.entries(entries).map(([id, content_value]) => ({ id, content_value })),
    ]);
    try {
      await Promise.all(Object.entries(entries).map(([id, value]) => api.updateMedia(id, value)));
      api.submitLog(user?.email || 'unknown', `Added ${label}`, 'success').catch(() => {});
      showToast(`${label} added`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Could not add ${label.toLowerCase()}`, 'error');
      refreshSiteContent();
    }
  };

  const addReview = async () => {
    const existing = siteContent
      .map((d: any) => d.id?.match(/^review_(\d+)_/))
      .filter(Boolean)
      .map((m: RegExpMatchArray) => parseInt(m[1]));
    const nextNum = existing.length > 0 ? Math.max(...existing) + 1 : 1;
    await addSiteContentEntries(
      {
        [`review_${nextNum}_name`]: 'New Reviewer',
        [`review_${nextNum}_role`]: 'Role',
        [`review_${nextNum}_quote`]: 'Review text',
      },
      `review #${nextNum}`
    );
  };

  const addTeamMember = async () => {
    const existing = siteContent
      .map((d: any) => d.id?.match(/^team_member_(\d+)_name$/))
      .filter(Boolean)
      .map((m: RegExpMatchArray) => parseInt(m[1]));
    const nextNum = existing.length > 0 ? Math.max(...existing) + 1 : 1;
    await addSiteContentEntries(
      {
        [`team_member_${nextNum}_name`]: 'New Member',
        [`team_member_${nextNum}_role`]: 'Role',
        [`team_member_${nextNum}_bio`]: 'Bio',
      },
      `team member #${nextNum}`
    );
  };

  const addTrajectoryStat = async () => {
    const existing = siteContent
      .map((d: any) => d.id?.match(/^trajectory_stat_(\d+)_label$/))
      .filter(Boolean)
      .map((m: RegExpMatchArray) => parseInt(m[1]));
    const nextNum = existing.length > 0 ? Math.max(...existing) + 1 : 1;
    await addSiteContentEntries(
      {
        [`trajectory_stat_${nextNum}_label`]: 'New Stat',
        [`trajectory_stat_${nextNum}_value`]: '0',
      },
      `trajectory stat #${nextNum}`
    );
  };

  const removeReview = async (num: number) => {
    if (!window.confirm(`Remove review #${num}?`)) return;
    const keys = [`review_${num}_name`, `review_${num}_role`, `review_${num}_quote`, `review_${num}_avatar`];
    setSiteContent((prev: any[]) => prev.filter((d: any) => !keys.includes(d.id)));
    const failures: string[] = [];
    for (const key of keys) {
      // Skip keys that are not in the current data (avoids 404 on missing avatar etc.)
      if (!siteContent.some((d: any) => d.id === key)) continue;
      try {
        const { error } = await api.deleteMedia(key);
        if (error) failures.push(key);
      } catch {
        failures.push(key);
      }
    }
    if (failures.length > 0) {
      showToast(`Could not remove: ${failures.join(', ')}`, 'error');
      refreshSiteContent();
    } else {
      api.submitLog(user?.email || 'unknown', `Deleted review #${num}`, 'success').catch(() => {});
      showToast('Review removed');
    }
  };

  const saveSiteField = (id: string, value: string) => {
    updateSiteContent(id, value, { silent: true });
  };

  const saveAll = async () => {
    setSavingAll(true);
    // Commit any focused editor first (covers onBlur-based fields too).
    (document.activeElement as HTMLElement | null)?.blur();
    // Tell every SiteField to flush its pending value.
    setSaveSignal((n) => n + 1);
    await new Promise((resolve) => setTimeout(resolve, 250));
    setSavingAll(false);
    showToast('All changes saved');
  };

  const savePromoVideo = (raw: string) => {
    const val = raw.trim();
    const youtubeUrlPattern = /(youtube\.com|youtu\.?be)\/.+/;
    if (val && youtubeUrlPattern.test(val)) {
      updateSiteContent('promo_video_url', val, { silent: true });
      return;
    }
    const iframeMatch = val.match(/<iframe[^>]+src="([^"]+)"[^>]*>/i);
    if (iframeMatch?.[1] && youtubeUrlPattern.test(iframeMatch[1])) {
      updateSiteContent('promo_video_url', iframeMatch[1], { silent: true });
    }
  };

  // Read a site_content value with a fallback.
  const getContent = (id: string, fallback = ''): string =>
    siteContent.find((d: any) => d.id === id)?.content_value ?? fallback;

  // Toggle a boolean setting stored in site_content.
  const toggleSetting = (id: string, current: boolean) => {
    updateSiteContent(id, current ? 'false' : 'true');
  };

  const handleChangePassword = async () => {
    setPwdError('');
    if (!pwdCurrent || !pwdNew || !pwdConfirm) {
      showToast('Please fill in all password fields', 'error');
      setPwdError('Please fill in all password fields');
      return;
    }
    const policyError =
      pwdNew.length < 8 ? 'New password must be at least 8 characters'
      : !/[A-Za-z]/.test(pwdNew) ? 'New password must contain at least one letter'
      : !/[0-9]/.test(pwdNew) ? 'New password must contain at least one number'
      : !/[^A-Za-z0-9]/.test(pwdNew) ? 'New password must contain at least one symbol'
      : '';
    if (policyError) {
      showToast(policyError, 'error');
      setPwdError(policyError);
      return;
    }
    if (pwdNew !== pwdConfirm) {
      showToast('New passwords do not match', 'error');
      setPwdError('New passwords do not match');
      return;
    }
    setChangingPassword(true);
    try {
      const { error } = await api.changePassword(pwdCurrent, pwdNew);
      if (error) throw new Error(error);
      api.submitLog(user?.email || 'unknown', 'Changed administrator password', 'success').catch(() => {});
      showToast('Password changed successfully!');
      setPwdError('');
      setPwdCurrent('');
      setPwdNew('');
      setPwdConfirm('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Password change failed';
      // Do NOT reset fields or complete the change when the current password is wrong.
      setPwdError(message);
      showToast(message, 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  const openCreateUser = () => {
    setUserForm({ full_name: '', email: '', username: '', role: 'member', password: '', is_active: true });
    setUserModal({ mode: 'create' });
  };

  const openEditUser = (u: any) => {
    setUserForm({
      full_name: u.profile?.full_name || '',
      email: u.email || '',
      username: u.username || '',
      role: u.role || 'member',
      password: '',
      is_active: u.is_active ?? true,
    });
    setUserModal({ mode: 'edit', id: u.id });
  };

  const submitUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userModal) return;
    setSavingUser(true);
    try {
      if (userModal.mode === 'create') {
        if (!userForm.password) {
          showToast('Password is required for a new user', 'error');
          setSavingUser(false);
          return;
        }
        const { error } = await api.createUser({
          email: userForm.email,
          password: userForm.password,
          full_name: userForm.full_name,
          username: userForm.username || null,
          role: userForm.role,
          is_active: userForm.is_active,
        });
        if (error) throw new Error(error);
        api.submitLog(user?.email || 'unknown', `Created user ${userForm.email}`, 'success').catch(() => {});
        showToast('User created');
      } else if (userModal.id) {
        const payload: Record<string, any> = {
          email: userForm.email,
          full_name: userForm.full_name,
          username: userForm.username || null,
          role: userForm.role,
          is_active: userForm.is_active,
        };
        if (userForm.password) payload.password = userForm.password;
        const { error } = await api.updateUser(userModal.id, payload);
        if (error) throw new Error(error);
        api.submitLog(user?.email || 'unknown', `Updated user ${userForm.email}`, 'success').catch(() => {});
        showToast('User updated');
      }
      setUserModal(null);
      fetchData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save user', 'error');
    } finally {
      setSavingUser(false);
    }
  };

  const deleteUser = async (u: any) => {
    if (!window.confirm(`Delete ${u.profile?.full_name || u.email}? This cannot be undone.`)) return;
    setUsers((prev) => prev.filter((x: any) => x.id !== u.id));
    try {
      const { error } = await api.deleteUser(u.id);
      if (error) throw new Error(error);
      api.submitLog(user?.email || 'unknown', `Deleted user ${u.email}`, 'success').catch(() => {});
      showToast('User deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
      fetchData();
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
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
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
    <><div className="flex min-h-screen bg-[#0a0c10] text-slate-300 font-sans">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-bold transition-all animate-in ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-500 text-white'}`}>
          {toast.message}
        </div>
      )}
      {confirmRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setConfirmRemove(null)}>
          <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-white font-bold text-lg mb-6">Remove this media?</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmRemove(null)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all">Cancel</button>
              <button onClick={async () => {
                const { type, num } = confirmRemove;
                setConfirmRemove(null);
                if (type === 'team_member') {
                  await deleteSiteContentKeys(
                    ['name', 'role', 'bio', 'avatar', 'linkedin', 'x', 'instagram'].map(
                      (key) => `team_member_${num}_${key}`
                    )
                  );
                }
              }} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-red-600 hover:bg-red-500 text-white transition-all">Remove</button>
            </div>
          </div>
        </div>
      )}
      {/* User create / edit modal */}
      {userModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => !savingUser && setUserModal(null)}>
          <form
            onSubmit={submitUser}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6 sm:p-8 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                {userModal.mode === 'create' ? <UserPlus className="size-5 text-blue-400" /> : <Pencil className="size-5 text-blue-400" />}
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">{userModal.mode === 'create' ? 'Add User' : 'Edit User'}</h3>
                <p className="text-xs text-slate-500">{userModal.mode === 'create' ? 'Create a new PAWIN member account' : 'Update account details and permissions'}</p>
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Full Name</label>
                <input
                  required
                  value={userForm.full_name}
                  onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50"
                  placeholder="e.g. Jonas Japhet Leonard"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Email</label>
                <input
                  required
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50"
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Username</label>
                <input
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50"
                  placeholder="Leave blank to generate from email"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Role</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50"
                  >
                    <option value="member">Member</option>
                    <option value="innovator">Innovator</option>
                    <option value="investor">Investor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                    {userModal.mode === 'create' ? 'Password' : 'New Password'}
                  </label>
                  <input
                    type="password"
                    required={userModal.mode === 'create'}
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50"
                    placeholder={userModal.mode === 'create' ? 'Minimum 6 characters' : 'Leave blank to keep current'}
                  />
                </div>
              </div>
              <label className="flex items-center justify-between bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-3 cursor-pointer">
                <span>
                  <span className="block text-sm font-bold text-white">Account Active</span>
                  <span className="block text-[11px] text-slate-500">Inactive users cannot sign in</span>
                </span>
                <input
                  type="checkbox"
                  checked={userForm.is_active}
                  onChange={(e) => setUserForm({ ...userForm, is_active: e.target.checked })}
                  className="size-5 accent-blue-500"
                />
              </label>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                type="button"
                onClick={() => setUserModal(null)}
                disabled={savingUser}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingUser}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all disabled:opacity-60"
              >
                {savingUser && <Loader2 className="size-4 animate-spin" />}
                {userModal.mode === 'create' ? 'Create User' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
      className={`fixed top-0 left-0 h-full w-full md:w-64 bg-[#0d1117] border-r border-slate-800 flex flex-col h-full z-40 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
    >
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

          <button 
            onClick={() => setActiveTab('current_trajectory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'current_trajectory' ? 'bg-emerald-500/10 text-emerald-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <TrendingUp className={`size-5 ${activeTab === 'current_trajectory' ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Current Trajectory</span>
          </button>


          <button
            onClick={() => setActiveTab("playground")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === "playground" ? "bg-violet-500/10 text-violet-400" : "hover:bg-slate-800/50 text-slate-400 hover:text-white"}`}>
            <Target className={`size-5 ${activeTab === "playground" ? "text-violet-400" : "text-slate-400 group-hover:text-white"}`} />
            <span className="font-semibold text-sm">Playground</span>
          </button>

          <button
            onClick={() => setActiveTab('community_reviews')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'community_reviews' ? 'bg-amber-500/10 text-amber-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <Star className={`size-5 ${activeTab === 'community_reviews' ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Community Reviews</span>
          </button>

          <button 
            onClick={() => setActiveTab('programs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'programs' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <BookOpen className={`size-5 ${activeTab === 'programs' ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Programs</span>
          </button>

          <button 
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'notifications' ? 'bg-pink-500/10 text-pink-400' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <Bell className={`size-5 ${activeTab === 'notifications' ? 'text-pink-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Notifications</span>
          </button>

          <button 
            onClick={() => setActiveTab('legal')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${activeTab === 'legal' ? 'bg-slate-800/80 text-white border border-slate-700' : 'hover:bg-slate-800/50 text-slate-400 hover:text-white'}`}
          >
            <ShieldCheck className={`size-5 ${activeTab === 'legal' ? 'text-[#ffae1f]' : 'text-slate-500 group-hover:text-slate-300'}`} />
            <span className="font-semibold text-sm">Legal</span>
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
      <main className="flex-1 min-h-screen md:ml-64">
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
                  className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[#ffae1f] text-sm hover:border-[#ffae1f]/50 transition-all shadow-lg overflow-hidden"
                >
                  {user?.profile?.avatar_url ? (
                    <img src={user.profile.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    user?.profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'A'
                  )}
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
                 activeTab === 'current_trajectory' ? <TrendingUp className="size-5 text-emerald-400" /> :
                 activeTab === 'community_reviews' ? <Star className="size-5 text-amber-400" /> :
                 activeTab === 'programs' ? <BookOpen className="size-5 text-blue-400" /> :
                 activeTab === 'notifications' ? <Bell className="size-5 text-pink-400" /> :
                 activeTab === 'legal' ? <ShieldCheck className="size-5 text-[#ffae1f]" /> :
                 <Settings className="size-5 text-[#ffae1f]" />}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">
                  {activeTab === 'applications' ? 'Command Center' : 
                   activeTab === 'users' ? 'User Directory' : 
                   activeTab === 'messages' ? 'Support Desk' : 
                   activeTab === 'events' ? 'Event Management' :
                   activeTab === 'logs' ? 'Security Audit' :
                   activeTab === 'current_trajectory' ? 'Current Trajectory' :
                   activeTab === 'playground' ? 'Playground' :
                   activeTab === 'community_reviews' ? 'Community Reviews' :
                   activeTab === 'programs' ? 'Programs' :
                   activeTab === 'notifications' ? 'Notifications' :
                   activeTab === 'legal' ? 'Legal Documents' :
                   activeTab === 'media' ? 'Media Center' : 'Platform Settings'}
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  {activeTab === 'applications' ? 'Overview of all innovator and investor applications' : 
                   activeTab === 'users' ? 'Manage global PAWIN member accounts and roles' : 
                   activeTab === 'messages' ? 'Review and respond to platform inquiries' : 
                   activeTab === 'events' ? 'Create and manage community meetups and events' :
                   activeTab === 'logs' ? 'Monitor system actions and security events' :
                   activeTab === 'current_trajectory' ? 'Manage growth roadmap and milestones' :
                   activeTab === 'playground' ? 'Create and test new UI/UX designs' :
                   activeTab === 'community_reviews' ? 'Moderate testimonials and community feedback' :
                   activeTab === 'programs' ? 'Manage PAWIN programs and initiatives' :
                   activeTab === 'notifications' ? 'Send broadcast notifications to all users' :
                   activeTab === 'legal' ? 'Manage privacy policy and terms of service' :
                    activeTab === 'media' ? 'Manage media content' : 'Configure platform-wide administrative controls'}
                </p>
              </div>            </Animated>
            
            <div className="flex items-center gap-3">
              {(['media', 'current_trajectory', 'community_reviews', 'legal', 'settings'] as string[]).includes(activeTab) && (
                <button
                  onClick={saveAll}
                  disabled={savingAll}
                  className="flex items-center gap-2 px-4 py-2 bg-[#ffae1f] text-slate-950 rounded-lg text-xs font-bold hover:bg-[#ffbe4d] transition-all disabled:opacity-60"
                >
                  {savingAll ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                  Save
                </button>
              )}
              <button 
                onClick={() => fetchData(true)}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-all disabled:opacity-60"
              >
                {loading ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Refresh Data
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 mb-8 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          {/* Subtle loading indicator — content stays mounted */}
          <div className={`h-0.5 w-full mb-6 overflow-hidden rounded-full bg-slate-800/60 transition-opacity ${loading ? 'opacity-100' : 'opacity-0'}`}>
            <div className="h-full w-1/3 rounded-full bg-[#ffae1f] animate-pulse" />
          </div>

          <div className="grid gap-4">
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
              ) : (
                <EmptyState icon={<LayoutDashboard className="size-16" />} text="No applications received yet" />
              )
            )}

            {activeTab === 'playground' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#0d1117] border border-slate-800/50 rounded-2xl p-6">
                  <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
                    <Target className="mx-auto mb-3 size-8 text-violet-400" />
                    <p className="text-sm font-bold text-white">Prototype block</p>
                    <p className="mt-2 text-xs text-slate-500">Use this tab for design experiments and quick UI prototypes.</p>
                  </div>
                </div>
                <div className="bg-[#0d1117] border border-slate-800/50 rounded-2xl p-6">
                  <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
                    <Star className="mx-auto mb-3 size-8 text-amber-400" />
                    <p className="text-sm font-bold text-white">Concept sandbox</p>
                    <p className="mt-2 text-xs text-slate-500">This placeholder keeps the dashboard buildable while preserving the tab.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-slate-500">{users.length} {users.length === 1 ? 'account' : 'accounts'}</p>
                  <button
                    onClick={openCreateUser}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-xs font-bold transition-all"
                  >
                    <Plus className="size-3.5" /> Add User
                  </button>
                </div>
                {users.length > 0 ? (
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
                                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-blue-400 font-bold text-xs uppercase overflow-hidden">
                                  {u.profile?.avatar_url ? (
                                    <img src={u.profile.avatar_url} alt="" className="h-full w-full object-cover" />
                                  ) : (
                                    u.profile?.full_name?.charAt(0) || u.email?.charAt(0) || 'U'
                                  )}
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
                              {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => openEditUser(u)}
                                  title="Edit user"
                                  className="p-2 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all"
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  onClick={() => deleteUser(u)}
                                  title="Delete user"
                                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState icon={<Users className="size-16" />} text="No profiles found. Sign up some users!" />
                )}
              </div>
            )}

            {activeTab === 'messages' && (
              <div className="grid gap-4 max-w-4xl">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <Animated key={msg.id} className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-white font-bold">{msg.subject}</h3>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${msg.processed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {msg.processed ? 'Processed' : 'Pending'}
                            </span>
                          </div>
                          <p className="text-slate-400 text-sm mb-2">{msg.message}</p>
                          <div className="flex items-center gap-4">
                            <p className="text-slate-600 text-xs">From: {msg.full_name} ({msg.email})</p>
                            <p className="text-slate-700 text-[10px]">{new Date(msg.created_at).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={async () => {
                              await api.processMessage(msg.id);
                              fetchData();
                            }}
                            className={`text-[10px] px-3 py-1.5 rounded-lg font-bold transition-all ${msg.processed ? 'bg-slate-800 text-slate-400 hover:bg-amber-500/10 hover:text-amber-400' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}
                          >
                            {msg.processed ? 'Unmark' : 'Mark Processed'}
                          </button>
                          <button onClick={() => deleteItem(msg.id, 'contact_messages')} className="text-slate-700 hover:text-red-400 p-1">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>
                    </Animated>
                  ))
                ) : (
                  <EmptyState icon={<Mail className="size-16" />} text="No inquiries yet" />
                )}
              </div>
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
                        <FileDrop name="image_file" accept="image/*" className="w-full" />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                        <textarea name="description" rows={3} placeholder="Describe the event..." className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500/50" />
                      </div>
                      <div className="md:col-span-2 flex justify-end">
                        <button type="submit" disabled={uploading !== null} className="bg-purple-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                          {uploading === 'event' ? <><Loader2 className="size-4 animate-spin" /> Uploading...</> : <><Plus className="size-4" /> {editingEventId ? 'Update Event' : 'Create Event'}</>}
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

                  {/* Hero Images */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Image className="size-5 text-amber-400" /> Hero Slideshow
                      <button onClick={() => setHeroPreview(true)} className="ml-auto text-[11px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5">
                        <Image className="size-3.5" /> Preview
                      </button>
                    </h3>
                    <div className="space-y-3 mb-4 p-4 bg-slate-900/30 rounded-xl border border-slate-800/50">
                      <p className="text-[11px] text-slate-400 font-medium">Requirements for best fit:</p>
                      <ul className="text-[11px] text-slate-500 space-y-1 list-disc list-inside">
                        <li>1920×1080px or wider (16:9 landscape)</li>
                        <li>Minimum 1200px wide</li>
                        <li>Dark or neutral center area for text readability</li>
                        <li>Keep file under 500KB for fast loading</li>
                      </ul>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[1, 2, 3, 4].map((num) => {
                        const currentImage = siteContent.find((d: any) => d.id === `hero_image_${num}`);
                        return (
                          <div key={num} className="space-y-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Slide #{num}</label>
                              {currentImage?.content_value && (
                                <>
                                <button onClick={() => deleteSiteContent(`hero_image_${num}`)} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                  <Trash2 className="size-3" /> Remove
                                </button>
                                <button onClick={() => updateSiteContent(`hero_image_${num}_visible`, (currentImage?.content_value === 'true' ? 'false' : 'true'))} className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1">
                                  {currentImage?.content_value === 'true' ? 'Hide' : 'Show'}
                                </button>
                                </>
                              )}
                            </div>
                            {currentImage?.content_value ? (
                              <div className="relative rounded-lg overflow-hidden h-28 bg-slate-900 border border-slate-800">
                                <img src={currentImage.content_value} alt={`Slide ${num}`} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className="h-28 rounded-lg bg-slate-900 border border-dashed border-slate-700 flex items-center justify-center">
                                <p className="text-slate-600 text-xs">No image</p>
                              </div>
                            )}
                            <div className="flex gap-2">
                              <FileDrop id={`hero_image_${num}_file`} accept="image/*" className="flex-1" />
                              <button onClick={async () => {
                                const fileInput = document.getElementById(`hero_image_${num}_file`) as HTMLInputElement;
                                if (fileInput.files && fileInput.files.length > 0) {
                                  const key = `hero_${num}`;
                                  setUploading(key);
                                  const uploadResp = await api.uploadFile(fileInput.files[0]);
                                  if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }
                                  updateSiteContent(`hero_image_${num}`, uploadResp.data.url);
                                  setUploading(null);
                                } else {
                                  showToast("Please select a file first", 'error');
                                }
                              }} disabled={uploading !== null} className="bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                                {uploading === `hero_${num}` ? <><Loader2 className="size-3 animate-spin" /> Upload</> : 'Upload'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Your Path to Success */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Target className="size-5 text-emerald-400" /> Your Path to Success
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { num: 1, title: "Submit Your Idea", desc: "Innovators submit their project proposals, outlining their vision, market potential, and the team behind it. Our process ensures your unique ideas are structured for maximum impact." },
                        { num: 2, title: "Get Discovered", desc: "Investors browse through a curated list of vetted projects, using advanced filters to find opportunities that match their criteria. Be the one they discover among thousands of potential innovations." },
                        { num: 3, title: "Secure Funding", desc: "Connect directly with interested investors, pitch your idea, and secure the capital you need to get started. Our platform facilitates direct and transparent financial engagement." },
                        { num: 4, title: "Build & Grow", desc: "Launch your project with the backing of our community and resources. We're here to support you at every stage of your growth, from initial launch to global scaling." },
                      ].map((step) => {
                        const currentTitle = siteContent.find((d: any) => d.id === `success_step_${step.num}_title`);
                        const currentDesc = siteContent.find((d: any) => d.id === `success_step_${step.num}_desc`);
                        const currentImage = siteContent.find((d: any) => d.id === `success_step_${step.num}_image`);
                        return (
                          <div key={step.num} className="space-y-3 bg-slate-900/50 p-5 rounded-xl border border-slate-800">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Step #{step.num}</label>
                              {currentImage?.content_value && (
                                <button onClick={() => deleteSiteContent(`success_step_${step.num}_image`)} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                  <Trash2 className="size-3" /> Remove Image
                                </button>
                              )}
                            </div>
                            {currentImage?.content_value ? (
                              <div className="relative rounded-lg overflow-hidden h-24 bg-slate-900 border border-slate-800">
                                <img src={currentImage.content_value} alt={`Step ${step.num}`} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className="h-24 rounded-lg bg-slate-900 border border-dashed border-slate-700 flex items-center justify-center">
                                <p className="text-slate-600 text-xs">No image</p>
                              </div>
                            )}
                            <div className="flex gap-2">
                              <FileDrop id={`success_step_${step.num}_file`} accept="image/*" className="flex-1" />
                              <button onClick={async () => {
                                const fileInput = document.getElementById(`success_step_${step.num}_file`) as HTMLInputElement;
                                if (fileInput.files && fileInput.files.length > 0) {
                                  const key = `success_img_${step.num}`;
                                  setUploading(key);
                                  const uploadResp = await api.uploadFile(fileInput.files[0]);
                                  if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }
                                  updateSiteContent(`success_step_${step.num}_image`, uploadResp.data.url);
                                  setUploading(null);
                                } else {
                                  showToast("Please select a file first", 'error');
                                }
                              }} disabled={uploading !== null} className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                                {uploading === `success_img_${step.num}` ? <><Loader2 className="size-3 animate-spin" /> Upload</> : 'Upload Image'}
                              </button>
                            </div>
                            <SiteField
                              contentId={`success_step_${step.num}_title`}
                              serverValue={currentTitle?.content_value || ''}
                              onSave={saveSiteField}
                              saveSignal={saveSignal}
                              placeholder={step.title}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500/50"
                            />
                            <SiteField
                              contentId={`success_step_${step.num}_desc`}
                              serverValue={currentDesc?.content_value || ''}
                              onSave={saveSiteField}
                              saveSignal={saveSignal}
                              multiline
                              rows={4}
                              placeholder={step.desc}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-emerald-500/50"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Homepage Video */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Video className="size-5 text-[#ffae1f]" /> Homepage Video <span className="text-sm font-normal text-slate-500">(Experience the Impact)</span>
                    </h3>
                    {/* Current video preview */}
                      {(() => {
                        const currentVideo = siteContent.find((d: any) => d.id === 'promo_video_url');
                        
                        // Extract YouTube URL from iframe HTML if needed
                        let videoUrl = currentVideo?.content_value;
                        const hasIframe = videoUrl && videoUrl.includes('<iframe');
                        if (hasIframe) {
                          const iframeMatch = videoUrl.match(/<iframe[^>]+src="([^"]+)"[^>]*>/i);
                          if (iframeMatch && iframeMatch[1]) {
                            videoUrl = iframeMatch[1];
                          }
                        }
                        
                        // Check if it's a YouTube URL (now definitely a URL, not iframe HTML)
                        const isYouTube = videoUrl && /(youtube\.com|youtu\.?be)\/.+/.test(videoUrl);
                        return currentVideo?.content_value ? (
                          <div className="mb-4 p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Current Video</p>
                              <button onClick={() => deleteSiteContent('promo_video_url')} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                <Trash2 className="size-3" /> Remove
                              </button>
                            </div>
                            {isYouTube ? (
                              <iframe 
                                width="100%" 
                                height="180" 
                                src={videoUrl + (videoUrl.includes('?') ? '&' : '?') + 'enablejsapi=1'}
                                title="PAWIN homepage video"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full rounded-lg object-cover"
                              />
                            ) : (
                              <video src={videoUrl} controls className="w-full rounded-lg object-cover" />
                            )}
                          </div>
                        ) : null;
                      })()}
                    <div className="w-full">
                      {/* YouTube URL or Iframe Textarea */}
                      <SiteField
                        id="promo_video_file"
                        contentId="promo_video_url"
                        serverValue={siteContent.find((d: any) => d.id === 'promo_video_url')?.content_value || ''}
                        onSave={(_id, value) => savePromoVideo(value)}
                        saveSignal={saveSignal}
                        multiline
                        rows={2}
                        saveOnChange
                        debounceMs={900}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 placeholder-slate-400 text-sm transition-colors disabled:opacity-50 resize-y"
                        placeholder="Paste YouTube URL OR full iframe HTML code
(e.g., https://youtu.be/VIDEO_ID or <iframe width='560' height='315' src='https://www.youtube.com/embed/VIDEO_ID' ...></iframe>)"
                      />
                      <button 
                        onClick={async () => {
                          const fileInput = document.getElementById('promo_video_file') as HTMLInputElement;
                          const urlInput = document.getElementById('promo_video_file') as HTMLTextAreaElement;
                          const val = urlInput?.value.trim();
                          
                          // If YouTube URL entered, save directly
                          const youtubeUrlPattern = /(youtube\.com|youtu\.?be)\/.+/;
                          if (val && youtubeUrlPattern.test(val)) {
                            updateSiteContent('promo_video_url', val);
                            showToast("YouTube URL updated successfully", 'success');
                            return;
                          }
                          
                          // Check if it's an iframe HTML being submitted via button
                          const iframeMatch = val.match(/<iframe[^>]+src="([^"]+)"[^>]*>/i);
                          if (iframeMatch && iframeMatch[1] && youtubeUrlPattern.test(iframeMatch[1])) {
                            updateSiteContent('promo_video_url', iframeMatch[1]);
                            showToast("YouTube URL extracted from iframe successfully", 'success');
                            return;
                          }
                          
                          // Otherwise, upload MP4 file
                          if (fileInput.files && fileInput.files.length > 0) {
                            setUploading('video');
                            const uploadResp = await api.uploadFile(fileInput.files[0]);
                            if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }
                            updateSiteContent('promo_video_url', uploadResp.data.url);
                            setUploading(null);
                            showToast("Video uploaded successfully", 'success');
                          } else {
                            showToast("Please enter a YouTube URL or iframe HTML, or select a file first", 'error');
                          }
                        }}
                        disabled={uploading !== null}
                        className="bg-[#ffae1f] text-slate-950 px-6 py-3 rounded-xl font-bold hover:bg-[#ffbe4d] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {uploading === 'video' ? <><Loader2 className="size-4 animate-spin" /> Uploading...</> : 'Upload Video'}
                      </button>
                      {/* YouTube URL helper */}
                      {(() => {
                        const ytUrl = siteContent.find((d: any) => d.id === 'promo_video_url');
                        return ytUrl?.content_value && /(youtube\.com|youtu\.?be)/.test(ytUrl.content_value) ? (
                          <div className="text-[10px] text-slate-500 mt-2">
                            <span>Tip:</span> Accepted formats: 
                            <kbd className="bg-slate-800/50 px-2 rounded text-xs ms-1">youtu.be/VIDEO_ID</kbd>, 
                            <kbd className="bg-slate-800/50 px-2 rounded text-xs ms-1">youtube.com/embed/VIDEO_ID</kbd>, 
                            or full <kbd className="bg-slate-800/50 px-2 rounded text-xs ms-1">iframe HTML</kbd>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  </div>

                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Image className="size-5 text-blue-400" /> What We Do
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                        const currentImage = siteContent.find((d: any) => d.id === `innovation_${num}_image`);
                        return (
                          <div key={num} className="space-y-3 bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Card #{num} Image</label>
                              {currentImage?.content_value && (
                                <button onClick={() => deleteSiteContent(`innovation_${num}_image`)} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                  <Trash2 className="size-3" /> Remove
                                </button>
                              )}
                            </div>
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
                              <FileDrop id={`innovation_${num}_file`} accept="image/*" className="flex-1" />
                              <button 
                                onClick={async () => {
                                  const fileInput = document.getElementById(`innovation_${num}_file`) as HTMLInputElement;
                                  if (fileInput.files && fileInput.files.length > 0) {
                                    const key = `innovation_${num}`;
                                    setUploading(key);
                                    const uploadResp = await api.uploadFile(fileInput.files[0]);
            if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }
                                    updateSiteContent(`innovation_${num}_image`, uploadResp.data.url);
                                    setUploading(null);
                                  } else {
                                    showToast("Please select a file first", 'error');
                                  }
                                }}
                                disabled={uploading !== null}
                                className="bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                              >
                                {uploading === `innovation_${num}` ? <><Loader2 className="size-3 animate-spin" /> Upload</> : 'Upload'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Community Moments */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Image className="size-5 text-emerald-400" /> Community Moments
                    </h3>

                    {moments.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {moments.map((moment: any) => (
                          <div key={moment.id} className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-800 bg-slate-900/50 cursor-pointer" onClick={() => setLightboxMoment(moment)}>
                            <img src={moment.image_url} alt={moment.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3">
                              <p className="text-white text-sm font-bold truncate">{moment.title}</p>
                              {moment.description && <p className="text-slate-400 text-xs truncate">{moment.description}</p>}
                              <div className="flex items-center gap-2 mt-2">
                                <button
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    const newOrder = prompt('New sort order:', String(moment.sort_order));
                                    if (newOrder !== null) {
                                      await api.updateMoment(moment.id, { ...moment, sort_order: parseInt(newOrder) });
                                      fetchData();
                                    }
                                  }}
                                  className="text-[10px] bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded font-bold"
                                >
                                  <FileText className="size-3 inline mr-1" />Reorder
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!window.confirm('Delete this moment?')) return;
                                    api.deleteMoment(moment.id);
                                    fetchData();
                                  }}
                                  className="text-[10px] bg-red-500/20 hover:bg-red-500/40 text-red-400 px-2 py-1 rounded font-bold"
                                >
                                  <Trash2 className="size-3 inline mr-1" />Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-600 text-sm py-8 text-center">No moments yet</p>
                    )}

                    {lightboxMoment && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setLightboxMoment(null)}>
                        <div className="relative max-w-4xl max-h-[90vh] w-full" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => setLightboxMoment(null)} className="absolute -top-10 right-0 text-white/60 hover:text-white text-sm font-bold">
                            Close ✕
                          </button>
                          <img src={lightboxMoment.image_url} alt={lightboxMoment.title} className="w-full h-full object-contain rounded-xl max-h-[85vh]" />
                          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 rounded-b-xl">
                            <p className="text-white font-bold">{lightboxMoment.title}</p>
                            {lightboxMoment.description && <p className="text-slate-300 text-sm">{lightboxMoment.description}</p>}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-slate-800">
                      <h4 className="text-sm font-bold text-white mb-4">Add New Moment</h4>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const form = e.target as HTMLFormElement;
                          const fd = new FormData(form);
                          const title = fd.get('moment_title') as string;
                          const description = fd.get('moment_desc') as string;
                          const fileInput = form.elements.namedItem('moment_file') as HTMLInputElement;

                          if (!fileInput.files || !fileInput.files[0]) {
                            showToast('Please select an image', 'error');
                            return;
                          }

                          setUploading('moment');
                          const uploadResp = await api.uploadFile(fileInput.files[0]);
                          if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }

                          const { error } = await api.createMoment({
                            title,
                            description,
                            image_url: uploadResp.data.url,
                            sort_order: moments.length
                          });

                          if (error) { showToast(error, 'error'); setUploading(null); return; }
                          setUploading(null);
                          form.reset();
                          fetchData();
                        }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        <input name="moment_title" required placeholder="Moment title" className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-emerald-500/50" />
                        <input name="moment_desc" placeholder="Short description" className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-emerald-500/50" />
                        <FileDrop name="moment_file" accept="image/*" required className="w-full" />
                        <button type="submit" disabled={uploading !== null} className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center">
                          {uploading === 'moment' ? <><Loader2 className="size-4 animate-spin" /> Uploading...</> : 'Add Moment'}
                        </button>
                      </form>
                    </div>
                  </div>
                  {/* Team Members */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Users className="size-5 text-emerald-400" /> Our Dedicated Team
                      </h3>
                      <button onClick={addTeamMember} className="text-[11px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5">
                        <Plus className="size-3.5" /> Add Member
                      </button>
                    </div>

                    {/* Group Photo */}
                    <div className="mb-8 p-5 bg-slate-900/50 rounded-xl border border-slate-800">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Group Photo</label>
                        {(() => {
                          const gp = siteContent.find((d: any) => d.id === 'team_group_photo');
                          return gp?.content_value ? (
                            <div className="flex items-center gap-3">
                              <img src={gp.content_value} alt="team group" className="h-12 rounded-lg object-cover border border-slate-700" />
                              <span className="text-[10px] text-slate-500">✓</span>
                              <button onClick={() => deleteSiteContent('team_group_photo')} className="text-[10px] text-red-400 hover:text-red-300 font-bold">Remove</button>
                            </div>
                          ) : null;
                        })()}
                      </div>
                      <div className="flex gap-2 items-center">
                        <FileDrop id="team_group_photo_file" accept="image/*" className="flex-1" />
                        <button onClick={async () => {
                          const fileInput = document.getElementById('team_group_photo_file') as HTMLInputElement;
                          if (fileInput.files && fileInput.files.length > 0) {
                            setUploading('team_group_photo');
                            const uploadResp = await api.uploadFile(fileInput.files[0]);
                            if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }
                            updateSiteContent('team_group_photo', uploadResp.data.url);
                            setUploading(null);
                          } else {
                            showToast('Please select an image', 'error');
                          }
                        }} disabled={uploading !== null} className="bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                          {uploading === 'team_group_photo' ? <><Loader2 className="size-3 animate-spin" /> Upload</> : 'Upload Photo'}
                        </button>
                      </div>
                    </div>

                    {(() => {
                      const memberIds = new Set<number>();
                      siteContent.forEach((d: any) => {
                        const match = d.id?.match(/^team_member_(\d+)_/);
                        if (match) memberIds.add(parseInt(match[1]));
                      });
                      const sortedIds = [...memberIds].sort((a, b) => a - b);
                      if (sortedIds.length === 0) {
                        return (
                          <div className="p-6 bg-slate-900/30 rounded-xl border border-dashed border-slate-700 text-center">
                            <Users className="size-8 text-slate-700 mx-auto mb-2" />
                            <p className="text-slate-600 text-sm">No team members yet. Click "Add Member" to create one.</p>
                          </div>
                        );
                      }
                      return (
                        <div className="space-y-4">
                          {sortedIds.map((num) => {
                            const name = siteContent.find((d: any) => d.id === `team_member_${num}_name`);
                            const role = siteContent.find((d: any) => d.id === `team_member_${num}_role`);
                            const bio = siteContent.find((d: any) => d.id === `team_member_${num}_bio`);
                            const avatar = siteContent.find((d: any) => d.id === `team_member_${num}_avatar`);
                            const linkedin = siteContent.find((d: any) => d.id === `team_member_${num}_linkedin`);
                            const x = siteContent.find((d: any) => d.id === `team_member_${num}_x`);
                            const instagram = siteContent.find((d: any) => d.id === `team_member_${num}_instagram`);
                            return (
                              <div key={num} className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
                                <div className="flex items-center justify-between mb-3">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Member #{num}</label>
                                  <button onClick={() => setConfirmRemove({ type: 'team_member', num })} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                    <Trash2 className="size-3" /> Remove
                                  </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                  <SiteField
                                    contentId={`team_member_${num}_name`}
                                    serverValue={name?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    placeholder="Full Name"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                  <SiteField
                                    contentId={`team_member_${num}_role`}
                                    serverValue={role?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    placeholder="Role (e.g. Founder & CEO)"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                </div>
                                <SiteField
                                  contentId={`team_member_${num}_bio`}
                                  serverValue={bio?.content_value || ''}
                                  onSave={saveSiteField}
                              saveSignal={saveSignal}
                                  multiline
                                  rows={3}
                                  placeholder="Short bio"
                                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50 mb-3"
                                />
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                                  <SiteField
                                    contentId={`team_member_${num}_linkedin`}
                                    serverValue={linkedin?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    inputType="url"
                                    placeholder="LinkedIn URL"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                  <SiteField
                                    contentId={`team_member_${num}_x`}
                                    serverValue={x?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    inputType="url"
                                    placeholder="X / Twitter URL"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                  <SiteField
                                    contentId={`team_member_${num}_instagram`}
                                    serverValue={instagram?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    inputType="url"
                                    placeholder="Instagram URL"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                </div>
                                <div className="flex gap-2 items-center">
                                  <FileDrop id={`team_member_${num}_file`} accept="image/*" className="flex-1" />
                                  <button onClick={async () => {
                                    const fileInput = document.getElementById(`team_member_${num}_file`) as HTMLInputElement;
                                    if (fileInput.files && fileInput.files.length > 0) {
                                      const key = `team_member_img_${num}`;
                                      setUploading(key);
                                      const uploadResp = await api.uploadFile(fileInput.files[0]);
                                      if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(key); return; }
                                      updateSiteContent(`team_member_${num}_avatar`, uploadResp.data.url);
                                      setUploading(null);
                                    } else {
                                      showToast('Please select an image', 'error');
                                    }
                                  }} disabled={uploading !== null} className="bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                                    {uploading === `team_member_img_${num}` ? <><Loader2 className="size-3 animate-spin" /> Upload</> : 'Upload Avatar'}
                                  </button>
                                  {avatar?.content_value && (
                                    <div className="flex items-center gap-2 ml-2">
                                      <img src={avatar.content_value} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                                      <span className="text-[10px] text-slate-500">✓</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Current Trajectory Tab */}
              {activeTab === 'current_trajectory' && (
                <div className="grid gap-6 max-w-5xl">
                  {/* Stats */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <TrendingUp className="size-5 text-emerald-400" /> Trajectory Stats
                      </h3>
                      <button onClick={addTrajectoryStat} className="text-[11px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5">
                        <Plus className="size-3.5" /> Add Stat
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {(() => {
                        const statIds = new Set<number>();
                        siteContent.forEach((d: any) => {
                          const match = d.id?.match(/^trajectory_stat_(\d+)_/);
                          if (match) statIds.add(parseInt(match[1]));
                        });
                        const sortedIds = [...statIds].sort((a, b) => a - b);
                        if (sortedIds.length === 0) {
                          return (
                            <div className="col-span-full p-6 bg-slate-900/30 rounded-xl border border-dashed border-slate-700 text-center">
                              <TrendingUp className="size-8 text-slate-700 mx-auto mb-2" />
                              <p className="text-slate-600 text-sm">No stats yet. Click "Add Stat" to create one.</p>
                            </div>
                          );
                        }
                        return sortedIds.map((num) => {
                          const label = siteContent.find((d: any) => d.id === `trajectory_stat_${num}_label`);
                          const value = siteContent.find((d: any) => d.id === `trajectory_stat_${num}_value`);
                          return (
                            <div key={num} className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
                              <div className="flex items-center justify-between mb-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Stat #{num}</label>
                                <button onClick={() => {
                                  deleteSiteContentKeys(
                                    [`trajectory_stat_${num}_label`, `trajectory_stat_${num}_value`],
                                    'Remove this stat?'
                                  );
                                }} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                  <Trash2 className="size-3" /> Remove
                                </button>
                              </div>
                              <SiteField
                                contentId={`trajectory_stat_${num}_label`}
                                serverValue={label?.content_value || ''}
                                onSave={saveSiteField}
                              saveSignal={saveSignal}
                                placeholder="Label (e.g. Active Members)"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500/50 mb-2"
                              />
                              <SiteField
                                contentId={`trajectory_stat_${num}_value`}
                                serverValue={value?.content_value || ''}
                                onSave={saveSiteField}
                              saveSignal={saveSignal}
                                inputType="number"
                                placeholder="Value"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-2xl font-bold text-white outline-none focus:border-emerald-500/50"
                              />
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                </div>
              )}

              {/* Community Reviews Tab */}
              {activeTab === 'community_reviews' && (
                <div className="grid gap-6 max-w-5xl">
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Star className="size-5 text-amber-400" /> Community Reviews
                      </h3>
                      <button onClick={addReview} className="text-[11px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5">
                        <Plus className="size-3.5" /> Add Review
                      </button>
                    </div>
                    {(() => {
                      const reviewIds = new Set<number>();
                      siteContent.forEach((d: any) => {
                        const match = d.id?.match(/^review_(\d+)_/);
                        if (match) reviewIds.add(parseInt(match[1]));
                      });
                      const sortedIds = [...reviewIds].sort((a, b) => a - b);
                      if (sortedIds.length === 0) {
                        return (
                          <div className="p-6 bg-slate-900/30 rounded-xl border border-dashed border-slate-700 text-center">
                            <Star className="size-8 text-slate-700 mx-auto mb-2" />
                            <p className="text-slate-600 text-sm">No reviews yet. Click "Add Review" to create one.</p>
                          </div>
                        );
                      }
                      return (
                        <div className="space-y-4">
                          {sortedIds.map((num) => {
                            const name = siteContent.find((d: any) => d.id === `review_${num}_name`);
                            const role = siteContent.find((d: any) => d.id === `review_${num}_role`);
                            const quote = siteContent.find((d: any) => d.id === `review_${num}_quote`);
                            const avatar = siteContent.find((d: any) => d.id === `review_${num}_avatar`);
                            return (
                              <div key={num} className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
                                <div className="flex items-center justify-between mb-3">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Review #{num}</label>
                                  <button onClick={() => removeReview(num)} className="text-[10px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
                                    <Trash2 className="size-3" /> Remove
                                  </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                  <SiteField
                                    contentId={`review_${num}_name`}
                                    serverValue={name?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    placeholder="Full Name"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                  <SiteField
                                    contentId={`review_${num}_role`}
                                    serverValue={role?.content_value || ''}
                                    onSave={saveSiteField}
                              saveSignal={saveSignal}
                                    placeholder="Role (e.g. Innovator, GreenCharge)"
                                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50"
                                  />
                                </div>
                                <SiteField
                                  contentId={`review_${num}_quote`}
                                  serverValue={quote?.content_value || ''}
                                  onSave={saveSiteField}
                              saveSignal={saveSignal}
                                  multiline
                                  rows={3}
                                  placeholder="Review quote"
                                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50 mb-3"
                                />
                                <div className="flex gap-2 items-center">
                                  <FileDrop id={`review_${num}_file`} accept="image/*" className="flex-1" />
                                  <button onClick={async () => {
                                    const fileInput = document.getElementById(`review_${num}_file`) as HTMLInputElement;
                                    if (fileInput.files && fileInput.files.length > 0) {
                                      const key = `review_img_${num}`;
                                      setUploading(key);
                                      const uploadResp = await api.uploadFile(fileInput.files[0]);
                                      if (uploadResp.error) { showToast(uploadResp.error, 'error'); setUploading(null); return; }
                                      updateSiteContent(`review_${num}_avatar`, uploadResp.data.url);
                                      setUploading(null);
                                    } else {
                                      showToast('Please select an image', 'error');
                                    }
                                  }} disabled={uploading !== null} className="bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                                    {uploading === `review_img_${num}` ? <><Loader2 className="size-3 animate-spin" /> Upload</> : 'Upload Avatar'}
                                  </button>
                                  {avatar?.content_value && (
                                    <div className="flex items-center gap-2 ml-2">
                                      <img src={avatar.content_value} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                                      <span className="text-[10px] text-slate-500">✓</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Programs Tab */}
              {activeTab === 'programs' && (
                <div className="grid gap-6 max-w-6xl">
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <BookOpen className="size-5 text-blue-400" /> Program Applications
                      </h3>
                      <span className="text-[11px] bg-slate-800 text-slate-400 px-3 py-1.5 rounded-lg font-bold">{applications.length} total</span>
                    </div>
                    {applications.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                          <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">ID</th>
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Name</th>
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Email</th>
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Interest</th>
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Status</th>
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Created</th>
                              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {applications.map((app) => (
                              <tr key={app.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-all">
                                <td className="px-4 py-4 text-xs text-slate-500 font-mono">{app.id}</td>
                                <td className="px-4 py-4 text-sm font-bold text-white">{app.full_name}</td>
                                <td className="px-4 py-4 text-sm text-slate-400">{app.email}</td>
                                <td className="px-4 py-4">
                                  <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold uppercase">{app.interest_type}</span>
                                </td>
                                <td className="px-4 py-4">
                                  <select
                                    value={app.status || 'pending'}
                                    onChange={async (e) => {
                                      await api.updateApplication(app.id, { status: e.target.value });
                                      fetchData();
                                    }}
                                    className={`text-[10px] font-bold px-2 py-1 rounded border outline-none cursor-pointer ${
                                      app.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                      app.status === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    }`}
                                  >
                                    <option value="pending" className="bg-slate-900 text-amber-400">Pending</option>
                                    <option value="approved" className="bg-slate-900 text-emerald-400">Approved</option>
                                    <option value="rejected" className="bg-slate-900 text-red-400">Rejected</option>
                                  </select>
                                </td>
                                <td className="px-4 py-4 text-xs text-slate-500">{new Date(app.created_at).toLocaleDateString()}</td>
                                <td className="px-4 py-4">
                                  <div className="flex items-center gap-2">
                                    <button onClick={() => { navigator.clipboard.writeText(app.email); showToast('Email copied!'); }} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-400 px-2 py-1 rounded font-bold transition-all" title="Copy email">Copy</button>
                                    <button onClick={() => deleteItem(app.id, 'applications')} className="text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-400 px-2 py-1 rounded font-bold transition-all">Delete</button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-6 bg-slate-900/30 rounded-xl border border-dashed border-slate-700 text-center">
                        <BookOpen className="size-8 text-slate-700 mx-auto mb-2" />
                        <p className="text-slate-600 text-sm">No applications yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <NotificationsPanel />
              )}

              {/* Legal Tab */}
              {activeTab === 'legal' && (
                <LegalPanel siteContent={siteContent} updateSiteContent={updateSiteContent} deleteSiteContent={deleteSiteContent} />
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="grid gap-6 max-w-4xl">
                  {/* General Configuration */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Settings className="size-5 text-[#ffae1f]" /> General Configuration
                    </h3>
                    <div className="space-y-6">
                      <div className="grid gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Platform Name</label>
                        <SiteField
                          contentId="platform_name"
                          serverValue={getContent('platform_name', 'PAWIN Platform')}
                          onSave={saveSiteField}
                          saveSignal={saveSignal}
                          placeholder="PAWIN Platform"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 transition-colors"
                        />
                      </div>
                      <div className="grid gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Support Email</label>
                        <SiteField
                          contentId="support_email"
                          serverValue={getContent('support_email', 'support@pawinplc.com')}
                          onSave={saveSiteField}
                          saveSignal={saveSignal}
                          inputType="email"
                          placeholder="support@pawinplc.com"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Security & Authentication */}
                  <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <ShieldCheck className="size-5 text-blue-400" /> Security & Authentication
                    </h3>
                    <div className="space-y-4">
                      {/* Two-Factor Authentication */}
                      <div className="flex items-center justify-between gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <div>
                          <p className="text-sm font-bold text-white">Two-Factor Authentication</p>
                          <p className="text-xs text-slate-500">Require 2FA for all administrator accounts</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={getContent('two_factor', 'false') === 'true'}
                          onClick={() => toggleSetting('two_factor', getContent('two_factor', 'false') === 'true')}
                          className={`relative shrink-0 w-12 h-6 rounded-full border transition-colors ${getContent('two_factor', 'false') === 'true' ? 'bg-[#ffae1f]/20 border-[#ffae1f]/30' : 'bg-slate-800 border-slate-700'}`}
                        >
                          <span className={`absolute top-1 w-4 h-4 rounded-full transition-all ${getContent('two_factor', 'false') === 'true' ? 'right-1 bg-[#ffae1f]' : 'left-1 bg-slate-500'}`} />
                        </button>
                      </div>

                      {/* Public Registration */}
                      <div className="flex items-center justify-between gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <div>
                          <p className="text-sm font-bold text-white">Public Registration</p>
                          <p className="text-xs text-slate-500">Allow new users to sign up without invitation</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={getContent('public_registration', 'true') === 'true'}
                          onClick={() => toggleSetting('public_registration', getContent('public_registration', 'true') === 'true')}
                          className={`relative shrink-0 w-12 h-6 rounded-full border transition-colors ${getContent('public_registration', 'true') === 'true' ? 'bg-[#ffae1f]/20 border-[#ffae1f]/30' : 'bg-slate-800 border-slate-700'}`}
                        >
                          <span className={`absolute top-1 w-4 h-4 rounded-full transition-all ${getContent('public_registration', 'true') === 'true' ? 'right-1 bg-[#ffae1f]' : 'left-1 bg-slate-500'}`} />
                        </button>
                      </div>

                      {/* Change Password */}
                      <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <div className="mb-4">
                          <p className="text-sm font-bold text-white">Change Password</p>
                          <p className="text-xs text-slate-500">Update the password used to log in to this admin account</p>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="grid gap-2 md:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Current Password</label>
                            <div className="relative">
                              <input
                                type={showPassword ? 'text' : 'password'}
                                value={pwdCurrent}
                                onChange={(e) => { setPwdCurrent(e.target.value); if (pwdError) setPwdError(''); }}
                                placeholder="Enter current password"
                                autoComplete="current-password"
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 pr-11 text-white outline-none focus:border-[#ffae1f]/50 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition-colors"
                              >
                                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                              </button>
                            </div>
                          </div>
                          <div className="grid gap-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">New Password</label>
                            <div className="relative">
                              <input
                                type={showPassword ? 'text' : 'password'}
                                value={pwdNew}
                                onChange={(e) => { setPwdNew(e.target.value); if (pwdError) setPwdError(''); }}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 pr-11 text-white outline-none focus:border-[#ffae1f]/50 transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition-colors"
                              >
                                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                              </button>
                            </div>
                          </div>
                          <div className="grid gap-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Confirm New Password</label>
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={pwdConfirm}
                              onChange={(e) => { setPwdConfirm(e.target.value); if (pwdError) setPwdError(''); }}
                              onKeyDown={(e) => { if (e.key === 'Enter') handleChangePassword(); }}
                              placeholder="Re-enter new password"
                              autoComplete="new-password"
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 transition-colors"
                            />
                          </div>
                        </div>
                        <PasswordStrength password={pwdNew} />
                        {pwdError && (
                          <p className="text-xs font-semibold text-red-400 mt-4">{pwdError}</p>
                        )}
                        <p className="text-xs text-slate-500 mt-4">Minimum 8 characters, mix of letters, numbers, and symbols</p>
                        <div className="mt-4 flex justify-end">
                          <button
                            type="button"
                            onClick={handleChangePassword}
                            disabled={changingPassword}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#ffae1f] text-slate-950 rounded-xl text-xs font-bold hover:bg-[#ffbe4d] transition-all disabled:opacity-60"
                          >
                            {changingPassword ? <Loader2 className="size-3.5 animate-spin" /> : null}
                            Change Password
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
        </div>
      </main>
    </div>

    {heroPreview && (
      <div className="fixed inset-0 z-50 bg-black/90" onClick={() => setHeroPreview(false)}>
        <div className="relative h-screen min-h-[600px] flex items-center justify-center text-center text-white" onClick={(e) => e.stopPropagation()}>
          {siteContent.filter((d: any) => d.id?.startsWith('hero_image_') && d.content_value).length > 0
            ? siteContent.filter((d: any) => d.id?.startsWith('hero_image_') && d.content_value).map((d: any, i: number) => (
                <div key={i} className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000" style={{ backgroundImage: `url(${d.content_value})`, opacity: i === heroPreviewIndex ? 1 : 0 }} />
              ))
            : (
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142029/pawin_assets/student_jpg.jpg)' }} />
            )}
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-slate-900 to-transparent" />
          <button onClick={() => setHeroPreview(false)} className="absolute top-4 right-4 z-30 text-white/50 hover:text-white text-sm font-bold">Close ✕</button>
          <div className="relative z-20 container mx-auto px-6">
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[#ffae1f] to-[#fe4f51]">
              Transforming Potential into Productivity
            </h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8 text-slate-200">
              PAWIN is a youth-led public-impact company in Tanzania, driving innovation, entrepreneurship, and socio-economic transformation.
            </p>
            <button className="bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] text-white font-semibold px-8 py-3.5 rounded-lg">
              Join the Movement
            </button>
          </div>
        </div>
      </div>
    )}

  </>);
};

const NotificationsPanel = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [autoWelcomeTitle, setAutoWelcomeTitle] = useState('Welcome to PAWIN!');
  const [autoWelcomeMessage, setAutoWelcomeMessage] = useState('Thank you for joining the movement. Stay tuned for updates.');
  const [savingAuto, setSavingAuto] = useState(false);

  const fetchNotifications = async () => {
    const [notifRes, contentRes] = await Promise.all([
      api.getNotifications(),
      api.getMedia()
    ]);
    if (notifRes.data) setNotifications(notifRes.data);
    if (contentRes.data) {
      const titleEntry = contentRes.data.find((d: any) => d.id === 'auto_notification_welcome_title');
      const msgEntry = contentRes.data.find((d: any) => d.id === 'auto_notification_welcome_message');
      if (titleEntry?.content_value) setAutoWelcomeTitle(titleEntry.content_value);
      if (msgEntry?.content_value) setAutoWelcomeMessage(msgEntry.content_value);
    }
    setLoading(false);
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSending(true);
    await api.createNotification({ title: title.trim(), message: message.trim() });
    setTitle('');
    setMessage('');
    setSending(false);
    fetchNotifications();
  };

  const handleDelete = async (id: number) => {
    await api.deleteNotification(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleSaveAuto = async () => {
    setSavingAuto(true);
    await Promise.all([
      api.updateMedia('auto_notification_welcome_title', autoWelcomeTitle),
      api.updateMedia('auto_notification_welcome_message', autoWelcomeMessage),
    ]);
    setSavingAuto(false);
  };

  if (loading) return <div className="text-center py-16 text-slate-500">Loading...</div>;

  return (
    <div className="grid gap-6 max-w-4xl">
      <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Bell className="size-4 text-pink-400" /> Auto Notifications</h3>
        <p className="text-xs text-slate-500 mb-4">Edit automatic notifications that appear to users.</p>
        <div className="space-y-3">
          <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
            <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Welcome Notification</p>
            <input type="text" value={autoWelcomeTitle} onChange={e => setAutoWelcomeTitle(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white outline-none focus:border-[#ffae1f]/50 text-sm mb-2" />
            <textarea value={autoWelcomeMessage} onChange={e => setAutoWelcomeMessage(e.target.value)} rows={2} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white outline-none focus:border-[#ffae1f]/50 text-sm" />
          </div>
          <button onClick={handleSaveAuto} disabled={savingAuto} className="bg-slate-800 text-white font-bold px-4 py-2 rounded-xl hover:bg-slate-700 transition-all text-xs disabled:opacity-50">
            {savingAuto ? 'Saving...' : 'Save Auto Notifications'}
          </button>
        </div>
      </div>
      <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Send Broadcast</h3>
        <form onSubmit={handleSend} className="space-y-4">
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Notification title" className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm" />
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Notification message" rows={3} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm" />
          <button type="submit" disabled={sending || !title.trim() || !message.trim()} className="bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] text-white font-bold px-6 py-3 rounded-xl hover:opacity-90 transition-all text-sm disabled:opacity-50">
            {sending ? 'Sending...' : 'Send to All Users'}
          </button>
        </form>
      </div>
      <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Sent Notifications ({notifications.length})</h3>
        {notifications.length === 0 ? (
          <p className="text-slate-500 text-sm">No notifications sent yet.</p>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="flex items-start justify-between bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{n.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{n.message}</p>
                  <p className="text-[10px] text-slate-600 mt-2">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                <button onClick={() => handleDelete(n.id)} className="p-2 text-slate-600 hover:text-red-400 ml-4">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const privacyPolicyTemplate = `<h2>1. Introduction</h2>
<p>Welcome to PAWIN PLC. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you about how we look after your personal data when you visit our website and tell you about your privacy rights and how the law protects you.</p>

<h2>2. The Data We Collect</h2>
<p>We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:</p>
<ul>
<li>Identity Data (name, username or similar identifier)</li>
<li>Contact Data (email address and telephone numbers)</li>
<li>Technical Data (IP address, browser type and version, time zone setting and location)</li>
<li>Usage Data (information about how you use our website)</li>
</ul>

<h2>3. How We Use Your Data</h2>
<p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
<ul>
<li>To register you as a new member or partner.</li>
<li>To manage our relationship with you.</li>
<li>To improve our website, services, and marketing.</li>
<li>To comply with a legal or regulatory obligation.</li>
</ul>

<h2>4. Data Security</h2>
<p>We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorized way, altered or disclosed.</p>

<h2>5. Contact Us</h2>
<p>If you have any questions about this privacy policy or our privacy practices, please contact us at: <a href="mailto:privacy@pawin.co.tz">privacy@pawin.co.tz</a></p>`;

const termsOfServiceTemplate = `<h2>1. Acceptance of Terms</h2>
<p>By accessing and using PAWIN PLC's platforms, services, and websites, you agree to comply with and be bound by the following terms and conditions. If you do not agree, please do not use our services.</p>

<h2>2. Use of Our Services</h2>
<p>You agree not to misuse our services. For example, do not interfere with our services or try to access them using a method other than the interface and instructions that we provide.</p>

<h2>3. Intellectual Property</h2>
<p>All content on our website and platforms, including graphics, text, logos, and software, is the property of PAWIN PLC or its content suppliers and is protected by international copyright laws.</p>

<h2>4. Limitation of Liability</h2>
<p>PAWIN PLC shall not be liable for any direct, indirect, incidental, special or consequential damages resulting from the use or inability to use our services.</p>

<h2>5. Modifications</h2>
<p>We reserve the right to change these terms from time to time as we see fit and your continued use of the site will signify your acceptance of any adjustment to these terms.</p>

<h2>6. Governing Law</h2>
<p>These terms are governed by the laws of the United Republic of Tanzania and any disputes will be subject to the exclusive jurisdiction of the Tanzanian courts.</p>`;

const CodeEditor = ({ value, onChange, onBlur }: { value: string, onChange: (val: string) => void, onBlur: () => void }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const [activeLine, setActiveLine] = useState(1);
  const lines = value.split('\n');

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyUp = () => {
    if (textareaRef.current) {
      const pos = textareaRef.current.selectionStart;
      setActiveLine(value.substring(0, pos).split('\n').length);
    }
  };

  const handleClick = () => {
    if (textareaRef.current) {
      const pos = textareaRef.current.selectionStart;
      setActiveLine(value.substring(0, pos).split('\n').length);
    }
  };

  const handleLineNumberClick = (line: number) => {
    if (textareaRef.current) {
      const lines = value.split('\n');
      let offset = 0;
      for (let i = 0; i < line - 1; i++) {
        offset += lines[i].length + 1;
      }
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(offset, offset);
      setActiveLine(line);
    }
  };

  return (
    <div className="flex border border-slate-800 rounded-xl overflow-hidden bg-slate-950 flex-1">
      <div ref={lineNumbersRef} className="select-none text-right font-mono overflow-y-auto scrollbar-none" style={{ paddingTop: '14px', paddingBottom: '14px', minWidth: `${Math.max(String(lines.length).length * 10 + 32, 44)}px` }}>
        {lines.map((_, i) => (
          <div
            key={i}
            onClick={() => handleLineNumberClick(i + 1)}
            className={`text-xs leading-6 px-2 cursor-pointer transition-colors ${i + 1 === activeLine ? 'text-[#ffae1f] bg-amber-500/10' : 'text-slate-600 hover:text-slate-400'}`}
          >
            {i + 1}
          </div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onScroll={handleScroll}
        onKeyUp={handleKeyUp}
        onClick={handleClick}
        className="flex-1 bg-transparent p-4 text-sm text-slate-300 font-mono outline-none leading-6 border-l border-slate-800 resize-none"
        spellCheck={false}
        wrap="off"
      />
    </div>
  );
};

const previewStyles = `
  h2 { font-size: 1.5rem; font-weight: 700; color: #f8fafc; margin-top: 1.5rem; margin-bottom: 0.75rem; }
  h3 { font-size: 1.25rem; font-weight: 600; color: #e2e8f0; margin-top: 1.25rem; margin-bottom: 0.5rem; }
  p { color: #94a3b8; line-height: 1.75; margin-bottom: 0.75rem; font-size: 0.875rem; }
  a { color: #ffae1f; text-decoration: underline; }
  a:hover { color: #fbbf24; }
  ul { list-style: disc; margin-left: 1.25rem; }
  ol { list-style: decimal; margin-left: 1.25rem; }
  li { color: #94a3b8; font-size: 0.875rem; line-height: 1.75; }
  strong { color: #f8fafc; font-weight: 600; }
  em { color: #cbd5e1; font-style: italic; }
  code { background: #1e293b; color: #f472b6; padding: 0.125rem 0.375rem; border-radius: 0.25rem; font-size: 0.8125rem; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
  pre { background: #0f172a; border: 1px solid #1e293b; border-radius: 0.5rem; padding: 1rem; overflow-x: auto; margin-bottom: 1rem; }
  pre code { background: none; padding: 0; color: #e2e8f0; }
  blockquote { border-left: 3px solid #ffae1f; padding-left: 1rem; color: #94a3b8; font-style: italic; margin: 1rem 0; }
  hr { border-color: #1e293b; margin: 1.5rem 0; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
  th { color: #f8fafc; font-weight: 600; text-align: left; padding: 0.5rem 0.75rem; border-bottom: 2px solid #334155; }
  td { color: #94a3b8; padding: 0.5rem 0.75rem; border-bottom: 1px solid #1e293b; }
  img { max-width: 100%; border-radius: 0.5rem; margin: 1rem 0; }
`;

const formatDate = (d: string | null | undefined) => {
  if (!d) return 'Not yet saved';
  const date = new Date(d);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const PreviewBox = ({ html, updatedAt }: { html: string, updatedAt?: string | null }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex-1 flex flex-col">
    <div className="flex-1 p-6 overflow-y-auto" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{previewStyles}</style>
      <p className="text-xs text-slate-500 italic mb-6">Last Updated: {formatDate(updatedAt)}</p>
      <div dangerouslySetInnerHTML={{ __html: html || '<p class="text-slate-600 italic">No content to preview</p>' }} />
    </div>
  </div>
);

const LegalPanel = ({ siteContent, updateSiteContent, deleteSiteContent }: { siteContent: any[], updateSiteContent: (id: string, value: string) => void, deleteSiteContent: (id: string) => void }) => {
  const [privacyDraft, setPrivacyDraft] = useState(siteContent.find((d: any) => d.id === 'legal_privacy_policy')?.content_value || privacyPolicyTemplate);
  const [termsDraft, setTermsDraft] = useState(siteContent.find((d: any) => d.id === 'legal_terms_of_service')?.content_value || termsOfServiceTemplate);
  const privacyContent = siteContent.find((d: any) => d.id === 'legal_privacy_policy');
  const termsContent = siteContent.find((d: any) => d.id === 'legal_terms_of_service');

  useEffect(() => {
    setPrivacyDraft(siteContent.find((d: any) => d.id === 'legal_privacy_policy')?.content_value || privacyPolicyTemplate);
    setTermsDraft(siteContent.find((d: any) => d.id === 'legal_terms_of_service')?.content_value || termsOfServiceTemplate);
  }, [siteContent]);

  const privacyUpdated = privacyContent?.updated_at;
  const termsUpdated = termsContent?.updated_at;

  return (
    <div className="grid gap-8 max-w-7xl">
      {/* Privacy Policy */}
      <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="size-5 text-[#ffae1f]" /> Privacy Policy
          </h3>
          {privacyContent && (
            <button onClick={() => deleteSiteContent('legal_privacy_policy')} className="text-[11px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
              <Trash2 className="size-3" /> Reset to Default
            </button>
          )}
        </div>
        <div className="flex gap-4 items-stretch">
          <div className="flex-1 flex flex-col min-h-[320px]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Editor</div>
              <span className="text-[10px] text-slate-500 italic">Last Updated: {formatDate(privacyUpdated)}</span>
            </div>
            <CodeEditor
              value={privacyDraft}
              onChange={setPrivacyDraft}
              onBlur={() => { if (privacyDraft) updateSiteContent('legal_privacy_policy', privacyDraft); }}
            />
          </div>
          <div className="flex-1 flex flex-col min-h-[320px]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-2">Preview</div>
            <PreviewBox html={privacyDraft} updatedAt={privacyUpdated} />
          </div>
        </div>
      </div>

      {/* Terms of Service */}
      <div className="bg-[#0d1117] border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="size-5 text-[#ffae1f]" /> Terms of Service
          </h3>
          {termsContent && (
            <button onClick={() => deleteSiteContent('legal_terms_of_service')} className="text-[11px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1">
              <Trash2 className="size-3" /> Reset to Default
            </button>
          )}
        </div>
        <div className="flex gap-4 items-stretch">
          <div className="flex-1 flex flex-col min-h-[320px]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Editor</div>
              <span className="text-[10px] text-slate-500 italic">Last Updated: {formatDate(termsUpdated)}</span>
            </div>
            <CodeEditor
              value={termsDraft}
              onChange={setTermsDraft}
              onBlur={() => { if (termsDraft) updateSiteContent('legal_terms_of_service', termsDraft); }}
            />
          </div>
          <div className="flex-1 flex flex-col min-h-[320px]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-2">Preview</div>
            <PreviewBox html={termsDraft} updatedAt={termsUpdated} />
          </div>
        </div>
      </div>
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
