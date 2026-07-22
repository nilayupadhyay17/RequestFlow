import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { Settings, Wrench, Home, LogOut, X, Wifi, WifiOff } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface LayoutProps {
  currentUser: User;
  onLogout: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentUser, onLogout, children }) => {
  const [showBanner, setShowBanner] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const checkConnection = async () => {
       const { error } = await supabase.from('profiles').select('count').limit(1);
       if (!error || error.code === 'PGRST116') {
           setIsConnected(true);
       } else {
           setIsConnected(false);
       }
    };
    checkConnection();
  }, []);

  const getIcon = (role: UserRole) => {
    console.log("currentUser");
      console.log(currentUser,currentUser.name.charAt(0));
    
    switch (role) {
      case UserRole.ADMIN: return <Settings className="w-3.5 h-3.5" />;
      case UserRole.TECHNICIAN: return <Wrench className="w-3.5 h-3.5" />;
      default: return <Home className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-industrial">
      {/* Network Status Banner — thin industrial strip */}
      {showBanner && (
        <div
          className={`px-4 py-1.5 text-xs font-mono uppercase tracking-wider relative print:hidden border-b ${
            isConnected
              ? 'bg-steel-800 text-steel-200 border-steel-700'
              : 'bg-amber-600 text-white border-amber-700'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>
                {isConnected
                  ? 'System online — connected to database'
                  : 'Offline mode — database keys missing. Data will not save.'}
              </span>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              className="ml-4 p-1 rounded-control hover:bg-white/10 transition-colors"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-steel-200 sticky top-0 z-50 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="brand-mark brand-mark-enter w-9 h-9">
              <Wrench className="w-5 h-5" strokeWidth={2.25} />
            </div>
            <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-steel-900">
              RequestFlow
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center text-right">
              <div className="mr-3 hidden sm:block">
                <p className="text-sm font-semibold text-steel-900">{currentUser.name}</p>
                <p className="text-[11px] font-mono uppercase tracking-wider text-steel-500">
                  {currentUser.role}
                </p>
              </div>
              <div className="h-9 w-9 rounded-control bg-steel-100 flex items-center justify-center text-steel-800 font-display font-bold text-lg border border-steel-300">
                {currentUser.name.charAt(0)}
              </div>
            </div>

            <div className="h-6 w-px bg-steel-200" />

            <button
              onClick={onLogout}
              className="btn-ghost text-steel-500 hover:text-status-open p-2"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center mb-6">
          <span className="role-stamp">
            {getIcon(currentUser.role)}
            {currentUser.role}
          </span>
        </div>
        {children}
      </main>

      <footer className="bg-white border-t border-steel-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-mono uppercase tracking-wider text-steel-500">
            &copy; {new Date().getFullYear()} RequestFlow Property Maintenance
          </p>
        </div>
      </footer>
    </div>
  );
};
