import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Wand2, Image as ImageIcon, Zap, Lock, Filter, Youtube, Loader2, ArrowRight } from 'lucide-react';
import { Logo } from '../components/Layout';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { auth, loginAnonymous, loginWithGoogle } from '../lib/firebase';

const Home = () => {
  const [loading, setLoading] = useState(false);
  const [showAdblockMsg, setShowAdblockMsg] = useState(false);
  const navigate = useNavigate();
  const setUser = useStore(state => state.setUser);
  
  useEffect(() => {
    // Simple adblock detection simulation
    const checkAdblock = () => {
      let adBlockEnabled = false;
      const testAd = document.createElement('div');
      testAd.innerHTML = '&nbsp;';
      testAd.className = 'adsbox';
      document.body.appendChild(testAd);
      window.setTimeout(function() {
        if (testAd.offsetHeight === 0) {
           adBlockEnabled = true;
           setShowAdblockMsg(true);
        }
        testAd.remove();
      }, 100);
    };
    checkAdblock();
    
    // Check firebase auth state if Firebase is loaded properly
    if (auth) {
      const unsubscribe = auth.onAuthStateChanged((user) => {
        setUser(user);
      });
      return unsubscribe;
    }
  }, [setUser]);

  return (
    <div className="min-h-screen bg-bg-dark overflow-hidden flex flex-col">
      {showAdblockMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel p-8 max-w-md w-full rounded-2xl text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-4">AdBlock Detected</h2>
            <p className="text-gray-300 mb-6">Please disable AdBlock to continue using SUNOKARTEL AI to support our free trial system.</p>
            <button onClick={() => setShowAdblockMsg(false)} className="neon-button w-full">I disabled it</button>
          </div>
        </div>
      )}

      <header className="fixed top-0 inset-x-0 h-20 z-40 bg-bg-dark/50 backdrop-blur-xl border-b border-surface-border">
        <div className="container mx-auto h-full px-6 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">Features</a>
            <a href="#pricing" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">Pricing</a>
            <Link to="/about" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">About</Link>
          </nav>
          <div className="flex items-center gap-4">
             <a href="https://www.youtube.com/@SUNOKARTEL" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-red-500">
               <Youtube className="w-5 h-5" />
             </a>
             <Link to="/login" className="px-6 py-2 rounded-full border border-surface-border hover:bg-surface transition-all text-sm font-medium">Login</Link>
             <Link to="/generate" className="neon-button hidden sm:block !px-6 !py-2 !text-sm">Start Creating</Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-32 pb-20">
        <section className="container mx-auto px-6 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-surface-border bg-surface mb-8">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                <span className="text-sm font-medium text-gray-300">New: Powerful Local Extraction 🧠</span>
              </div>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-6"
            >
              Ultimate <span className="text-gradient">AI Image Studio</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              Generate stunning images from text, edit with precision, and bring your imagination to life. Use your own API keys for unlimited power.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/generate" className="neon-button flex items-center gap-2 w-full sm:w-auto justify-center">
                <Wand2 className="w-5 h-5" /> Generate Image
              </Link>
              <Link to="/edit" className="px-8 py-3 rounded-full border border-surface-border hover:bg-surface transition-all flex items-center gap-2 font-medium w-full sm:w-auto justify-center">
                <ImageIcon className="w-5 h-5" /> Image Editor
              </Link>
            </motion.div>
          </div>
          
          {/* Dashboard Preview / Generator Box */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-20 mx-auto max-w-5xl glass-panel rounded-3xl p-2 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10" />
            <div className="relative bg-bg-dark rounded-[22px] border border-surface-border p-6 md:p-10">
               <div className="flex flex-col md:flex-row gap-6">
                 <div className="flex-1 space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">Imagine anything...</label>
                      <textarea 
                        className="glass-input min-h-[120px] resize-none text-lg"
                        placeholder="A futuristic cyberpunk city with flying cars and neon lights, highly detailed, 8k..."
                        readOnly
                      />
                    </div>
                    <div className="flex gap-4">
                       <button className="neon-button flex-1 opacity-80 cursor-default flex justify-center items-center gap-2">
                         <Wand2 className="w-4 h-4" /> Generate
                       </button>
                    </div>
                 </div>
                 <div className="flex-1">
                    <div className="aspect-square rounded-2xl bg-surface border border-surface-border flex items-center justify-center overflow-hidden relative">
                       <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?q=80&w=1080&auto=format&fit=crop')] bg-cover bg-center opacity-80 hover:scale-105 transition-transform duration-700" />
                    </div>
                 </div>
               </div>
            </div>
          </motion.div>
        </section>

        {/* Features Box */}
        <section id="features" className="container mx-auto px-6 mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Professional Tools</h2>
            <p className="text-gray-400">Everything you need to create perfect images.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <FeatureCard 
               icon={Zap} 
               title="Faster Generation Mode" 
               description="Use Gemini for magic AI edits or our fast local model for precise object extractions—all in the browser."
             />
             <FeatureCard 
               icon={Filter} 
               title="Advanced Editor" 
               description="Inpaint, outpaint, crop, remove background, and apply layers directly in the browser."
             />
             <FeatureCard 
               icon={Lock} 
               title="Secure & Private" 
               description="We don't store your API keys on our servers. Everything runs safely from your browser."
             />
          </div>
        </section>
        
        {/* Pricing/Trial section */}
        <section id="pricing" className="container mx-auto px-6 mt-32">
          <div className="glass-panel p-8 md:p-12 rounded-3xl max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12">
             <div className="flex-1">
               <h3 className="text-3xl font-display font-bold mb-4">Free Trial System</h3>
               <p className="text-gray-400 mb-6">Start creating right away without any setup.</p>
               <ul className="space-y-3 mb-8">
                 <li className="flex items-center gap-3 text-sm text-gray-300"><span className="w-1.5 h-1.5 rounded-full bg-secondary"></span> 2 images instantly free</li>
                 <li className="flex items-center gap-3 text-sm text-gray-300"><span className="w-1.5 h-1.5 rounded-full bg-secondary"></span> Watch ads to unlock 3 more</li>
                 <li className="flex items-center gap-3 text-sm text-gray-300"><span className="w-1.5 h-1.5 rounded-full bg-secondary"></span> Daily maximum 5 images</li>
               </ul>
             </div>
             <div className="flex-1 w-full relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary blur-2xl opacity-20" />
                <div className="relative bg-bg-dark rounded-2xl p-8 border border-primary/20 text-center">
                   <h4 className="text-xl font-bold mb-2 text-gradient">Unlimited Power</h4>
                   <p className="text-sm text-gray-400 mb-6">Add your own API key to bypass all limits.</p>
                   <Link to="/settings" className="neon-button flex items-center justify-center gap-2 w-full text-sm">
                     Add API Key <ArrowRight className="w-4 h-4" />
                   </Link>
                </div>
             </div>
          </div>
        </section>

      </main>

      <footer className="border-t border-surface-border bg-bg-dark pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
            <Logo />
            <div className="flex gap-6">
               <Link to="/terms" className="text-sm text-gray-400 hover:text-white">Terms</Link>
               <Link to="/privacy" className="text-sm text-gray-400 hover:text-white">Privacy Policy</Link>
               <Link to="/contact" className="text-sm text-gray-400 hover:text-white">Contact</Link>
            </div>
          </div>
          <div className="text-center text-sm text-gray-500 flex flex-col items-center gap-2">
            <p>&copy; {new Date().getFullYear()} SUNOKARTEL AI. All rights reserved.</p>
            <a href="https://www.youtube.com/@SUNOKARTEL" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white transition-colors">
              <Youtube className="w-4 h-4" /> Subscribe on YouTube
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <div className="glass-panel p-8 rounded-2xl transition-transform duration-300 hover:-translate-y-2">
    <div className="w-12 h-12 rounded-xl bg-surface border border-surface-border flex items-center justify-center mb-6 text-secondary">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
  </div>
);

export default Home;
