import React, { useState } from 'react';
import { Key, ShieldCheck, Zap, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';

const Settings = () => {
  const { geminiApiKey, reveApiKey, setGeminiApiKey, setReveApiKey } = useStore();
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showReveKey, setShowReveKey] = useState(false);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">API Settings</h1>
        <p className="text-gray-400">Manage your API keys for unlimited access.</p>
      </div>

      <div className="max-w-xl mx-auto">
        {/* Gemini Key */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="w-12 h-12 rounded-xl bg-surface border border-surface-border flex items-center justify-center mb-6 text-primary">
            <Zap className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold mb-2">Gemini API Key</h2>
          <p className="text-sm text-gray-400 mb-6">Unlocks high quality image generation and reasoning capabilities.</p>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <label htmlFor="gemini-key-input" className="block text-sm font-medium text-gray-300 cursor-pointer">Your Key</label>
                {geminiApiKey && <CheckCircle2 className="w-4 h-4 text-green-500" />}
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input 
                    id="gemini-key-input"
                    type={showGeminiKey ? "text" : "password"}
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="glass-input w-full pr-10 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowGeminiKey(!showGeminiKey)}
                    aria-label={showGeminiKey ? "Hide Gemini API Key" : "Show Gemini API Key"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none rounded"
                  >
                    {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {window.aistudio && (
                   <button 
                     onClick={() => window.aistudio?.openSelectKey()}
                     className="px-4 bg-secondary/10 hover:bg-secondary/20 text-secondary border border-secondary/20 rounded-xl transition-colors text-sm font-medium whitespace-nowrap focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                   >
                     Select Google Key
                   </button>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-500">
               Get your key from <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="text-secondary hover:underline">Google AI Studio</a>.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 glass-panel p-6 rounded-2xl bg-gradient-to-r from-surface to-transparent border-l-4 border-l-secondary">
        <div className="flex gap-4">
          <ShieldCheck className="w-6 h-6 text-secondary shrink-0" />
          <div>
            <h3 className="font-bold mb-1">Security & Privacy</h3>
            <p className="text-sm text-gray-400">
              Your API keys are stored entirely locally in your browser's secure storage. They are never transmitted to our servers or stored in any database.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
