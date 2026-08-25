import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wand2, Image as ImageIcon, LayoutDashboard, History, 
  Settings, Menu, X, Youtube, LogOut, Key 
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { logOut } from '../lib/firebase';

import Home from '../pages/Home';
import Generate from '../pages/Generate';
import Editor from '../pages/Editor';
import Dashboard from '../pages/Dashboard';
import SettingsPage from '../pages/Settings';
import HistoryPage from '../pages/History';

export const Logo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-2", className)}>
    <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary p-[2px] shadow-[0_0_15px_rgba(8,247,254,0.3)]">
      <div className="absolute inset-0 bg-bg-dark rounded-lg m-[2px] flex items-center justify-center">
        <span className="font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary text-sm">SK</span>
      </div>
    </div>
    <span className="font-display font-bold text-xl tracking-wider text-white">
      SUNO<span className="text-secondary">KARTEL</span> <span className="text-sm text-primary font-normal">AI</span>
    </span>
  </div>
);

const Sidebar = ({ mobileOpen, setMobileOpen }: { mobileOpen: boolean, setMobileOpen: (v: boolean) => void }) => {
  const location = useLocation();
  const user = useStore(state => state.user);
  
  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Generate', path: '/generate', icon: Wand2 },
    { name: 'Image Editor', path: '/edit', icon: ImageIcon },
    { name: 'History', path: '/history', icon: History },
    { name: 'API Settings', path: '/settings', icon: Key },
  ];

  const handleLogout = async () => {
    try {
      await logOut();
      useStore.getState().setUser(null);
    } catch(e) {
      console.error(e);
    }
  }

  const content = (
    <div className="h-full flex flex-col pt-6 pb-4 px-4">
      <Link to="/" className="mb-12 px-2" onClick={() => setMobileOpen(false)}>
        <Logo />
      </Link>
      
      <div className="flex-1 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + '/');
          
          return (
            <Link 
              key={link.path} 
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                isActive ? "text-white" : "text-gray-400 hover:text-white"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active" 
                  className="absolute inset-0 bg-surface border border-surface-border rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className={cn("w-5 h-5 relative z-10", isActive && "text-secondary")} />
              <span className="font-medium relative z-10">{link.name}</span>
            </Link>
          );
        })}
      </div>
      
      <div className="mt-8 pt-4 border-t border-surface-border">
        {user ? (
          <button 
            onClick={handleLogout}
            aria-label="Log out"
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface rounded-xl transition-colors text-gray-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-center gap-2">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-8 h-8 rounded-full" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                  {user.email ? user.email.charAt(0).toUpperCase() : 'A'}
                </div>
              )}
              <span className="text-sm truncate max-w-[120px]">{user.email || 'Anonymous'}</span>
            </div>
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <Link to="/login" className="neon-button text-center block text-sm py-2">
            Login
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-72 h-screen fixed inset-y-0 left-0 bg-black/50 backdrop-blur-3xl border-r border-surface-border z-40">
        {content}
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 w-72 bg-[#09090b] border-r border-surface-border z-50 lg:hidden"
            >
              {content}
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="absolute top-6 right-4 text-gray-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const Header = ({ setMobileOpen, mobileOpen }: { setMobileOpen: (v: boolean) => void, mobileOpen?: boolean }) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-bg-dark/80 backdrop-blur-xl border-b border-surface-border flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-4">
        <button
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden text-gray-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-1"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="hidden sm:block">
          <div className="px-3 py-1 rounded-full border border-surface-border bg-surface text-xs font-medium text-gray-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Online
          </div>
        </div>
        <a 
          href="https://www.youtube.com/@SUNOKARTEL" 
          target="_blank" 
          rel="noreferrer"
          aria-label="SUNOKARTEL YouTube Channel"
          className="text-gray-400 hover:text-red-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg p-1"
        >
          <Youtube className="w-6 h-6" />
        </a>
      </div>
    </header>
  );
};

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  if (isHome) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-bg-dark">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 lg:ml-72 flex flex-col min-w-0">
        <Header setMobileOpen={setMobileOpen} mobileOpen={mobileOpen} />
        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
