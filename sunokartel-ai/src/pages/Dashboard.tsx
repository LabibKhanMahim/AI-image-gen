import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Wand2, Image as ImageIcon, History, Key, Zap, Flame } from 'lucide-react';
import { useStore } from '../store/useStore';

const Dashboard = () => {
  const { user, geminiApiKey, reveApiKey, freeImagesGenerated, maxFreeImages } = useStore();
  const hasApiKey = !!geminiApiKey || !!reveApiKey;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Welcome Back</h1>
          <p className="text-gray-400">Here's your studio overview</p>
        </div>
        {hasApiKey && (
          <div className="px-4 py-2 rounded-full border border-secondary/20 bg-secondary/10 text-secondary flex items-center gap-2 text-sm font-medium">
            <Zap className="w-4 h-4" /> Unlimited Power Active
          </div>
        )}
      </div>

      {!hasApiKey && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 glass-panel p-6 rounded-2xl bg-gradient-to-r from-bg-dark to-surface border border-surface-border relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 blur-3xl rounded-full" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
             <div>
                <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-primary" /> Free Trial Status
                </h2>
                <div className="flex items-center gap-4 mb-2">
                  <div className="flex-1 max-w-[200px] h-2 bg-black/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-secondary"
                      style={{ width: `${(freeImagesGenerated / maxFreeImages) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{freeImagesGenerated} / {maxFreeImages} used</span>
                </div>
                <p className="text-sm text-gray-400">Add an API key to unlock unlimited generation and editing.</p>
             </div>
             <Link to="/settings" className="neon-button !py-2 shrink-0">Connect API Key</Link>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { title: "Generate Image", icon: Wand2, desc: "Create from text", path: "/generate", color: "text-primary" },
          { title: "Image Editor", icon: ImageIcon, desc: "Advanced AI tools", path: "/edit", color: "text-secondary" },
          { title: "Your History", icon: History, desc: "Saved artworks", path: "/history", color: "text-purple-400" },
          { title: "API Settings", icon: Key, desc: "Manage access", path: "/settings", color: "text-gray-300" }
        ].map((item, i) => (
          <Link 
            key={i} to={item.path}
            className="glass-panel p-6 rounded-2xl hover:-translate-y-1 transition-all hover:shadow-[0_0_20px_rgba(255,46,147,0.1)] group"
          >
            <div className={`w-12 h-12 rounded-xl bg-surface border border-surface-border flex items-center justify-center mb-4 ${item.color} group-hover:scale-110 transition-transform`}>
              <item.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold mb-1">{item.title}</h3>
            <p className="text-sm text-gray-400">{item.desc}</p>
          </Link>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
         <h2 className="text-xl font-bold">Recent Artworks</h2>
         <Link to="/history" className="text-sm text-secondary hover:underline">View All</Link>
      </div>

      <div className="glass-panel p-8 rounded-2xl text-center text-gray-500 flex flex-col items-center">
         <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
         <p>You haven't generated any images yet.</p>
         <Link to="/generate" className="mt-4 neon-button !py-2 text-sm">Start Generating</Link>
      </div>
    </div>
  );
};

export default Dashboard;
