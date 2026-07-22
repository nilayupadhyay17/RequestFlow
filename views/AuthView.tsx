import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { db } from '../services/db';
import { setDemoMode, isSupabaseConfigured } from '../services/supabaseClient';
import { Wrench, UserPlus, LogIn, AlertCircle, Loader2, WifiOff } from 'lucide-react';

interface AuthViewProps {
  onLogin: (user: User) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.RESIDENT);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const user = await db.login(email, password);
        onLogin(user);
      } else {
        const user = await db.register(name, email, password, role);
        onLogin(user);
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message || "Authentication failed.";

      if (msg.includes('fetch') || msg.includes('network') || msg.includes('connection')) {
        msg = "Connection to server failed.";
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const autoFill = (demoRole: string) => {
    setIsLogin(true);
    if (demoRole === 'ADMIN') {
      setEmail('admin@requestflow.com');
      setPassword('admin');
    } else if (demoRole === 'TECH') {
      setEmail('jordan@requestflow.com');
      setPassword('password');
    } else {
      setEmail('maya@requestflow.com');
      setPassword('password');
    }
  };

  return (
    <div className="min-h-screen bg-industrial flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md animate-fade-in">
        <div className="flex justify-center">
          <div className="brand-mark brand-mark-enter w-16 h-16">
            <Wrench className="w-8 h-8" strokeWidth={2.25} />
          </div>
        </div>
        <h1 className="mt-5 text-center font-display text-5xl font-bold uppercase tracking-wide text-steel-900">
          RequestFlow
        </h1>
        <p className="mt-2 text-center font-mono text-xs uppercase tracking-[0.18em] text-steel-500">
          Property maintenance control
        </p>
        <p className="mt-1 text-center text-sm text-steel-600">
          {isLogin ? 'Sign in to your work order console' : 'Create your account'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md motion-panel">
        <div className="panel overflow-hidden">
          <div className="panel-header flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel-600">
              {isLogin ? 'WO-AUTH-01 · Sign in' : 'WO-AUTH-02 · Register'}
            </span>
            <span className="chip bg-steel-100 text-steel-600 border-steel-300">
              Secure
            </span>
          </div>

          <div className="px-6 py-6 sm:px-8">
            {isSupabaseConfigured && error.includes('Connection') && (
              <div className="mb-4 border border-status-assignedBorder bg-status-assignedBg p-3 rounded-control">
                <p className="text-xs text-status-assigned flex items-center font-mono uppercase tracking-wider">
                  <WifiOff className="w-3.5 h-3.5 mr-1.5" />
                  Server unreachable
                </p>
                <button
                  type="button"
                  onClick={() => setDemoMode(true)}
                  className="btn-secondary mt-2 w-full text-xs"
                >
                  Switch to Offline Demo Mode
                </button>
              </div>
            )}

            {!isSupabaseConfigured && (
              <div className="mb-5 flex items-center justify-between gap-2 border border-steel-200 bg-steel-50 px-3 py-2 rounded-control">
                <p className="text-[11px] font-mono uppercase tracking-wider text-steel-600">
                  Demo mode · local data
                </p>
                <button
                  type="button"
                  onClick={() => setDemoMode(false)}
                  className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 hover:text-amber-800"
                >
                  Go online
                </button>
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              {!isLogin && (
                <>
                  <div>
                    <label className="label-field">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label-field">Role</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole(UserRole.RESIDENT)}
                        className={`px-3 py-2 border text-sm font-semibold rounded-control transition-colors ${
                          role === UserRole.RESIDENT
                            ? 'bg-amber-50 border-amber-600 text-amber-800'
                            : 'bg-white border-steel-300 text-steel-700 hover:bg-steel-50'
                        }`}
                      >
                        Resident
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole(UserRole.TECHNICIAN)}
                        className={`px-3 py-2 border text-sm font-semibold rounded-control transition-colors ${
                          role === UserRole.TECHNICIAN
                            ? 'bg-amber-50 border-amber-600 text-amber-800'
                            : 'bg-white border-steel-300 text-steel-700 hover:bg-steel-50'
                        }`}
                      >
                        Technician
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="label-field">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="password" className="label-field">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                />
              </div>

              {error && (
                <div className="rounded-control border border-status-openBorder bg-status-openBg p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-status-open mt-0.5 shrink-0" />
                    <p className="text-sm font-medium text-status-open">{error}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isLogin ? (
                  <>
                    <LogIn className="w-4 h-4" /> Sign In
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" /> Create Account
                  </>
                )}
              </button>
            </form>

            {/* Demo access — compact, secondary */}
            <div className="mt-6 pt-4 border-t border-steel-200">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-steel-400 mb-2">
                Demo access
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { key: 'RES', label: 'Resident', sub: 'Maya' },
                    { key: 'TECH', label: 'Tech', sub: 'Jordan' },
                    { key: 'ADMIN', label: 'Admin', sub: 'Alex' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => autoFill(item.key)}
                    className="flex flex-col items-center justify-center px-2 py-1.5 border border-steel-200 rounded-control bg-steel-50/80 hover:border-amber-500 hover:bg-amber-50 transition-colors"
                  >
                    <span className="text-[11px] font-semibold text-steel-700">{item.label}</span>
                    <span className="text-[10px] font-mono text-steel-400">{item.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                  setEmail('');
                  setPassword('');
                }}
                className="btn-secondary w-full"
              >
                {isLogin ? 'Create an account' : 'Sign in instead'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
