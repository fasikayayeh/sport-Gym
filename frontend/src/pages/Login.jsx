import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Dumbbell, Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Redirect after successful login when user updates
  useEffect(() => {
    if (showConfetti && user) {
      const timer = setTimeout(() => {
        if (user.role === 'admin') navigate('/admin-dashboard');
        else if (user.role === 'trainer') navigate('/trainer-dashboard');
        else navigate('/member-dashboard');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [showConfetti, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const res = await login(email, password);

      if (res.success) {
        // Trigger success confetti
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#0ea5e9', '#22c55e']
        });
        setShowConfetti(true);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 dark:bg-slate-950">
      {/* Background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 h-[500px] w-[500px] rounded-full bg-brand-500/10 blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 h-[500px] w-[500px] rounded-full bg-accent-500/10 blur-[120px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-xl shadow-brand-500/30">
            <Dumbbell className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
            Smart Sports Gym
          </h2>
          <p className="mt-1 text-sm text-slate-400 font-medium">
            Log in to manage your fitness lifestyle
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-slate-800/60 backdrop-blur-xl border border-slate-700/60 rounded-3xl p-8 shadow-2xl shadow-slate-950">
          {error && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 p-3.5 mb-6 text-sm text-red-400">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <p className="font-semibold">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-2xl bg-slate-900 border border-slate-700/80 py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl bg-slate-900 border border-slate-700/80 py-3 pl-11 pr-11 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-brand-500 hover:bg-brand-600 active:scale-[0.98] py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-slate-700/50 pt-5 text-sm text-slate-400 font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 font-bold">
              Sign Up
            </Link>
          </div>
        </div>

        {/* Demo credentials box */}
        <div className="mt-6 bg-slate-800/40 border border-slate-700/40 rounded-2xl p-4 text-xs text-slate-400 text-center">
          <p className="font-bold text-slate-300 mb-1">Demo Credentials:</p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="font-bold text-slate-200">Admin:</span>
              <p>admin@gym.com</p>
            </div>
            <div>
              <span className="font-bold text-slate-200">Trainer:</span>
              <p>trainer1@gym.com</p>
            </div>
            <div>
              <span className="font-bold text-slate-200">Member:</span>
              <p>member1@gym.com</p>
            </div>
          </div>
          <p className="mt-1 text-[10px] text-slate-500">Password: password123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
