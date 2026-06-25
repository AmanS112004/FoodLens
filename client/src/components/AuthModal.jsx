import React, { useState } from 'react';
import { useApp } from '../store/context';
import { X, Lock, Mail, User, ShieldCheck } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { loginUser, registerUser, loading } = useApp();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isLogin) {
      const res = await loginUser(email, password);
      if (res.success) {
        onClose();
      } else {
        setErrorMsg(res.msg);
      }
    } else {
      if (!name) return setErrorMsg('Name is required');
      const res = await registerUser(name, email, password);
      if (res.success) {
        onClose();
      } else {
        setErrorMsg(res.msg);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoal/40 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden bg-brand-cardBg border border-brand-primary/20 rounded-2xl shadow-premium animate-in fade-in zoom-in duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-brand-charcoal/60 hover:text-brand-charcoal bg-brand-secondary/40 hover:bg-brand-secondary rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-8">
          <div className="flex items-center gap-2 mb-2 text-brand-primary">
            <ShieldCheck className="w-6 h-6" />
            <span className="font-bold text-lg tracking-tight uppercase">ProteinLens</span>
          </div>

          <h3 className="text-2xl font-bold tracking-tight text-brand-charcoal mb-1">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h3>
          <p className="text-sm text-brand-charcoal/70 mb-6">
            {isLogin ? 'Sign in to access your protein metrics' : 'Start verifying the protein content of your foods'}
          </p>

          {errorMsg && (
            <div className="px-4 py-3 mb-4 text-xs font-semibold border text-red-700 bg-red-50 border-red-200 rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/65 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-charcoal/40" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/65 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-charcoal/40" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 text-sm bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal/65 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-charcoal/40" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 text-sm bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary mt-2 py-3.5 font-bold"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-brand-charcoal/70">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setErrorMsg('');
              }}
              className="font-bold text-brand-primary hover:underline"
            >
              {isLogin ? 'Create one' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
