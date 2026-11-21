import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { DottedSurface } from './ui/dotted-surface';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { api } from '../services/api';

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

const getPasswordStrength = (pass: string) => {
  let score = 0;
  if (pass.length > 8) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  return score;
};

const strengthConfig = [
  { label: "Too Weak", color: "bg-red-500/50", text: "text-red-400" },
  { label: "Weak", color: "bg-orange-500/50", text: "text-orange-400" },
  { label: "Fair", color: "bg-yellow-500/50", text: "text-yellow-400" },
  { label: "Strong", color: "bg-green-500/50", text: "text-green-500" },
  { label: "Ultra Strong", color: "bg-emerald-500", text: "text-emerald-400" },
];

function PasswordInput(props: any) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? 'text' : 'password'} className="bg-slate-800/50 border-slate-700 text-white h-12 text-center rounded-xl pr-12" />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setShow(v => !v)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

const variants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 }
};

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Onboarding state (new Google users)
  const [step, setStep] = useState(0);
  const [onboarding, setOnboarding] = useState({ username: '', full_name: '', email: '' });
  const [password, setPassword] = useState('');

  useEffect(() => {
    // PAWIN: use one-time login code instead of JWT-in-URL to avoid token leakage
    (async () => {
      const code = searchParams.get('code');
      const tokenFromCode = code ? await api.exchangeCode(code) : null;
      const token = tokenFromCode?.data?.access_token || searchParams.get('token');
      const isNew = searchParams.get('is_new') === 'true';

      if (!token) {
        navigate('/signin', { replace: true });
        return;
      }

      // Strip the code/token from the URL so it isn't persisted
      const url = new URL(window.location.href);
      url.searchParams.delete('code');
      url.searchParams.delete('token');
      window.history.replaceState({}, url.pathname + url.search, url);

      localStorage.setItem('auth_token', token);
      api.setToken(token);

      const response = await api.verifyToken();
      if (response.data) {
        window.dispatchEvent(new CustomEvent('authChange'));
        if (isNew) {
          const data = response.data;
          setUser(data);
          setOnboarding({
            username: data.username || (data.email || '').split('@')[0].toLowerCase(),
            full_name: data.profile?.full_name || '',
            email: data.email || '',
          });
          setStep(0);
        } else {
          navigate('/', { replace: true });
        }
      } else {
        setError('Could not verify your session. Please sign in again.');
      }
      setLoading(false);
    })();
  }, [searchParams, navigate]);

  const goToTellUsMore = () => {
    sessionStorage.setItem('pawin_pending_google', JSON.stringify({
      username: onboarding.username,
      full_name: onboarding.full_name,
      email: onboarding.email,
      password,
    }));
    navigate('/signup/tell-us-more?flow=google');
  };

  const strength = getPasswordStrength(password);

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-900 text-slate-300">
        <DottedSurface />
        <div className="animate-spin h-10 w-10 border-2 border-slate-700 border-t-[#ffae1f] rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-900 text-slate-400">
        <DottedSurface />
        <div className="text-center max-w-sm p-8">
          <p className="text-red-400 text-sm mb-4">{error}</p>
          <Button variant="brand" onClick={() => navigate('/signin')}>Back to Sign In</Button>
        </div>
      </div>
    );
  }

  if (step === 0) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 overflow-x-hidden overflow-y-auto relative">
        <DottedSurface />
        <style>{`input, textarea, select { font-size: 16px !important; }`}</style>
        <div className="w-full max-w-lg p-8 md:p-12 relative z-50 py-16">
          <div className="mx-auto grid w-full max-w-[360px] gap-0">
            <div className="flex justify-center -mt-8 -mb-8 transition-all duration-500 relative z-10">
              <img src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png" className="h-40 w-auto brightness-110" alt="" aria-hidden="true" />
            </div>
            <AnimatePresence mode="wait">
              <motion.div key="onb0" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.4, ease: "easeInOut" }} className="flex flex-col gap-4">
                <div className="flex flex-col items-center gap-1 text-center">
                  <h1 className="text-2xl font-bold tracking-tight text-white">Welcome to PAWIN</h1>
                  <p className="text-sm text-slate-400">Finish setting up your profile</p>
                </div>
                <div className="grid gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Username</label>
                    <Input value={onboarding.username} onChange={e => setOnboarding(p => ({ ...p, username: e.target.value }))} className="bg-slate-800/50 border-slate-700 text-white h-12 text-center" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Full Name</label>
                    <Input value={onboarding.full_name} onChange={e => setOnboarding(p => ({ ...p, full_name: e.target.value }))} className="bg-slate-800/50 border-slate-700 text-white h-12 text-center" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Email</label>
                    <Input value={onboarding.email} readOnly className="bg-slate-800/50 border-slate-700 text-slate-400 h-12 text-center opacity-70 cursor-not-allowed" />
                  </div>
                  <Button disabled={!onboarding.username} onClick={() => setStep(1)} variant="brand" size="xl" className="h-12 shadow-lg shadow-[#ffae1f]/10">
                    Continue
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 overflow-x-hidden overflow-y-auto relative">
        <DottedSurface />
        <style>{`input, textarea, select { font-size: 16px !important; }`}</style>
        <div className="w-full max-w-lg p-8 md:p-12 relative z-50 py-16">
          <div className="mx-auto grid w-full max-w-[360px] gap-0">
            <div className="flex justify-center -mt-8 -mb-8 transition-all duration-500 relative z-10">
              <img src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png" className="h-40 w-auto brightness-110" alt="" aria-hidden="true" />
            </div>
          <AnimatePresence mode="wait">
            <motion.div key="onb1" variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.4, ease: "easeInOut" }} className="flex flex-col gap-4">
              <div className="flex flex-col items-center gap-1 text-center">
                <h1 className="text-2xl font-bold tracking-tight text-white">Create Account</h1>
                <p className="text-sm text-slate-400">Secure your account with a password</p>
              </div>
              <div className="grid gap-4 mt-2">
                <PasswordInput autoFocus placeholder="••••••••" value={password} onChange={(e: any) => setPassword(e.target.value)} />
                {password && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Security Health</span>
                      <span className={cn("text-[10px] uppercase font-bold tracking-widest", strengthConfig[strength].text)}>{strengthConfig[strength].label}</span>
                    </div>
                    <div className="flex gap-1 h-1">
                      {[0, 1, 2, 3, 4].map(i => (
                        <div key={i} className={cn("flex-1 rounded-full transition-all duration-500", i <= strength ? strengthConfig[strength].color : "bg-slate-800")} />
                      ))}
                    </div>
                  </div>
                )}
                {error && <p className="text-red-400 text-xs text-center">{error}</p>}
                <Button disabled={strength < 2} onClick={goToTellUsMore} variant="brand" size="xl" className="h-12 shadow-lg shadow-[#ffae1f]/10">
                  Continue
                </Button>
                <button onClick={() => setStep(0)} className="text-xs text-slate-500 hover:text-slate-300">Go Back</button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
    );
  }
};

export default AuthCallback;