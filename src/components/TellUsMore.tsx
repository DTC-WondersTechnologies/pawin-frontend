import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DottedSurface } from './ui/dotted-surface';
import { Button } from './ui/button';
import { SourceSelect } from './ui/source-select';
import { api } from '../services/api';

const TellUsMore: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const flow = searchParams.get('flow') === 'google' ? 'google' : 'signup';

  const [selected, setSelected] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggle = (option: string) => {
    if (option === 'Prefer not to say') {
      setSelected(option === 'Prefer not to say' ? ['Prefer not to say'] : []);
      return;
    }
    setSelected((prev) => {
      let next = prev.filter((s) => s !== 'Prefer not to say');
      if (next.includes(option)) next = next.filter((s) => s !== option);
      else next.push(option);
      return next;
    });
  };

  const buildSourceValue = () => {
    if (selected.includes('Prefer not to say') || selected.length === 0) return 'Prefer not to say';
    const parts = [...selected];
    if (selected.includes('Other')) {
      const text = otherText.trim();
      parts[parts.indexOf('Other')] = text ? `Other: ${text}` : 'Other';
    }
    return parts.join(', ');
  };

  const finish = async () => {
    setError('');
    setLoading(true);
    const source = buildSourceValue();

    if (flow === 'signup') {
      const data = sessionStorage.getItem('pawin_pending_signup');
      if (!data) {
        setError('Signup data missing. Please start over.');
        setLoading(false);
        navigate('/signup', { replace: true });
        return;
      }
      try {
        const form = JSON.parse(data);
        const reg = await api.register({
          email: form.email,
          password: form.password,
          full_name: form.name,
          username: form.username,
          heard_about_us: source,
          role: 'member',
        });
        if (reg.error) throw new Error(reg.error);
        await api.login(form.email, form.password);
        sessionStorage.removeItem('pawin_pending_signup');
        navigate('/', { replace: true });
      } catch (e: any) {
        setError(e.message || 'Could not create account');
        setLoading(false);
      }
    } else {
      const data = sessionStorage.getItem('pawin_pending_google');
      if (!data) {
        setError('Onboarding data missing. Please start over.');
        setLoading(false);
        navigate('/signin', { replace: true });
        return;
      }
      try {
        const form = JSON.parse(data);
        const pwd = await api.setPassword(form.password);
        if (pwd.error) throw new Error(pwd.error);
        const patch: any = { heard_about_us: source };
        if (form.username) patch.username = form.username;
        if (form.full_name) patch.full_name = form.full_name;
        const upd = await api.updateProfile(patch);
        if (upd.error) throw new Error(upd.error);
        window.dispatchEvent(new CustomEvent('authChange'));
        sessionStorage.removeItem('pawin_pending_google');
        navigate('/', { replace: true });
      } catch (e: any) {
        setError(e.message || 'Could not finish setup');
        setLoading(false);
      }
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-slate-900 text-slate-300 overflow-x-hidden overflow-y-auto relative">
      <DottedSurface />
      <style>{`input, textarea, select { font-size: 16px !important; }`}</style>
      <div className="w-full max-w-lg p-8 md:p-12 relative z-50 py-16">
        <div className="mx-auto grid w-full max-w-[380px] gap-0">
          <div className="flex justify-center -mt-8 -mb-8 transition-all duration-500 relative z-10">
            <img src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png" className="h-40 w-auto brightness-110" alt="" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-2xl font-bold tracking-tight text-white">Where did you hear about us?</h1>
              <p className="text-sm text-slate-400">Select as many as apply</p>
            </div>
            <SourceSelect
              selected={selected}
              onToggle={toggle}
              otherText={otherText}
              onOtherText={setOtherText}
            />
            {error && <p className="text-red-400 text-xs text-center">{error}</p>}
            <Button disabled={loading} onClick={finish} variant="brand" size="xl" className="h-12 shadow-lg shadow-[#ffae1f]/10">
              {loading ? 'Finishing...' : flow === 'google' ? 'Finish' : 'Create Account'}
            </Button>
            <button onClick={() => navigate(-1)} className="text-xs text-slate-500 hover:text-slate-300">Go Back</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TellUsMore;