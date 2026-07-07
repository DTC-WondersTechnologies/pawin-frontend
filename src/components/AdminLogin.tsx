import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ShieldCheck, ArrowLeft, Mail, Lock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // If already logged in as admin, go straight to dashboard
    const checkSession = async () => {
      const response = await api.verifyToken();
      if (response.data && response.data.role === 'admin') {
        navigate('/admin');
      }
    };
    checkSession();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const response = await api.login(email, password);

    if (response.error) {
      setError(response.error);
      setLoading(false);
      return;
    }

    // Success login, now check for admin role
    const verifyResp = await api.verifyToken();

    if (verifyResp.data && verifyResp.data.role === 'admin') {
      navigate('/admin');
    } else {
      await api.logout();
      setError("Access Denied: You do not have administrator privileges.");
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#05070a] relative overflow-hidden">
      {/* Abstract Background Decor (kept from original for brand identity) */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#ffae1f]/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#fe4f51]/5 rounded-full blur-[120px]" />

      <div className="flex flex-1 flex-col justify-center px-4 py-10 lg:px-6 z-10 animate-fade-in-up">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          
          <div className="flex justify-center mb-2">
            <img 
              src="/img/pawin_logo.png" 
              alt="PAWIN Logo" 
              className="h-44 w-auto object-contain"
            />
          </div>

          <h3 className="text-center text-2xl font-semibold text-white">
            Welcome Back
          </h3>
          <p className="text-center text-sm text-slate-500 mt-2">
            Enter your credentials to access your account.
          </p>

          {error && (
            <div className="mt-6 bg-red-500/10 border border-red-500/30 p-3 rounded-xl text-red-400 text-xs text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email-login"
                className="text-sm font-medium text-slate-300"
              >
                Email
              </label>
              <div className="relative group mt-2">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#ffae1f] transition-colors">
                  <Mail className="size-4" />
                </div>
                <input 
                  type="email" 
                  id="email-login"
                  required
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white text-sm outline-none focus:border-[#ffae1f]/50 focus:bg-slate-950 transition-all shadow-sm"
                  placeholder="admin@pawin.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password-login"
                className="text-sm font-medium text-slate-300"
              >
                Password
              </label>
              <div className="relative group mt-2">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#ffae1f] transition-colors">
                  <Lock className="size-4" />
                </div>
                <input 
                  type="password" 
                  id="password-login"
                  required
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white text-sm outline-none focus:border-[#ffae1f]/50 focus:bg-slate-950 transition-all shadow-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="mt-6 w-full bg-gradient-to-r from-[#ffae1f] to-[#fe4f51] text-white font-medium py-3 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-[#ffae1f]/20 flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign in
                  <ChevronRight className="size-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Forgot your password?{" "}
            <a
              href="#"
              className="font-medium text-[#ffae1f] hover:text-[#ffae1f]/80 transition-colors"
            >
              Reset password
            </a>
          </p>
          
          <div className="mt-8 pt-6 border-t border-slate-800/50 flex justify-center">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-medium"
            >
              <ArrowLeft className="size-4" />
              Return to Website
            </button>
          </div>
        </div>
      </div>

       <style>{`
          @keyframes fade-in-up {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up {
            animation: fade-in-up 0.4s ease-out forwards;
          }
        `}</style>
    </div>
  );
};

export default AdminLogin;
