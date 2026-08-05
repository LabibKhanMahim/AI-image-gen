import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Download, AlertTriangle, Key, Loader2, Maximize2, Image as ImageIcon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { generateImageWithGemini } from '../lib/gemini';
import { Link } from 'react-router-dom';

const Generate = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAdModal, setShowAdModal] = useState(false);
  const [watchingAd, setWatchingAd] = useState(false);

  const { 
    geminiApiKey, reveApiKey, 
    freeImagesGenerated, maxFreeImages, incrementFreeImages 
  } = useStore();

  const hasAistudioKey = !!process.env.API_KEY;
  const hasApiKey = !!geminiApiKey || !!reveApiKey || hasAistudioKey;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    if (window.aistudio) {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
        }
      } catch (e) {
         console.warn("Error checking/requesting API key", e);
      }
    }
    
    if (!hasApiKey) {
      if (freeImagesGenerated >= 2 && freeImagesGenerated < maxFreeImages) {
        setShowAdModal(true);
        return;
      }
      if (freeImagesGenerated >= maxFreeImages) {
        setError("Daily free limit reached. Please add your API key for unlimited access.");
        return;
      }
    }

    setIsGenerating(true);
    setError(null);
    setImageUrl(null);

    try {
      const url = await generateImageWithGemini(prompt, geminiApiKey);
      setImageUrl(url);
      
      if (!hasApiKey) {
        incrementFreeImages();
      }
    } catch (err: any) {
      const errMessage = err.message || JSON.stringify(err) || "Failed to generate image.";
      
      if (errMessage.includes('403') || errMessage.includes('PERMISSION_DENIED')) {
        setError("Your default key doesn't have permissions or hit a limit. Please select a valid API Key when prompted, or in Settings.");
      } else {
        setError(errMessage);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWatchAd = () => {
    setWatchingAd(true);
    setTimeout(() => {
      setWatchingAd(false);
      setShowAdModal(false);
      incrementFreeImages(); // They unlocked 1 more, in a real app this logic might increment remaining limits
      handleGenerate(); // Auto generate after ad
    }, 3000);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Generate Image</h1>
        <p className="text-gray-400">Turn your imagination into stunning visuals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="prompt-input" className="block text-sm font-medium text-gray-300">Prompt</label>
              {prompt && (
                <button
                  type="button"
                  onClick={() => setPrompt('')}
                  className="text-xs text-primary hover:text-secondary transition-colors cursor-pointer font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded px-1"
                  aria-label="Clear prompt text"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="relative mb-4">
              <textarea
                id="prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value.slice(0, 1000))}
                className="glass-input min-h-[160px] w-full resize-none pb-8"
                placeholder="Describe what you want to see... e.g., A cyberpunk city in the rain..."
                maxLength={1000}
              />
              <div
                className="absolute bottom-2 right-3 text-[10px] text-gray-500 font-mono select-none"
                aria-live="polite"
              >
                {prompt.length}/1000
              </div>
            </div>
            
            {!hasApiKey && (
              <div className="mb-4 text-xs text-gray-400 p-3 rounded-xl bg-surface border border-surface-border flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <p>You have used {freeImagesGenerated} / {maxFreeImages} free images.</p>
                  <Link to="/settings" className="text-secondary hover:underline mt-1 inline-block">Add API key for unlimited</Link>
                </div>
              </div>
            )}

            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="neon-button w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
              {isGenerating ? 'Generating...' : 'Generate Art'}
            </button>
            
            {error && (
               <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex flex-col gap-3">
                 <p className="text-red-500 text-sm">{error}</p>
                 {error.includes('permissions') && window.aistudio && (
                   <button 
                     onClick={async () => {
                        await window.aistudio?.openSelectKey();
                        handleGenerate(); // Retry
                     }}
                     className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors self-start"
                   >
                     Select Google API Key
                   </button>
                 )}
               </div>
            )}
          </div>
          
          <div className="glass-panel p-6 rounded-2xl">
             <h3 className="text-sm font-medium text-gray-300 mb-4">Prompt Suggestions</h3>
             <div className="space-y-2">
                {[
                  "Neon lit tokyo street at midnight, highly detailed 8k",
                  "A cute robot making coffee, watercolor style",
                  "A majestic dragon flying over a frozen castle, cinematic lighting"
                ].map(p => (
                  <button 
                    key={p} 
                    onClick={() => setPrompt(p)}
                    aria-label={`Use suggestion: ${p}`}
                    className="block w-full text-left p-3 rounded-xl bg-surface border border-surface-border hover:bg-surface-border transition-colors text-sm text-gray-400 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-secondary"
                  >
                    {p}
                  </button>
                ))}
             </div>
          </div>
        </div>

        {/* Right Col: Output */}
        <div className="lg:col-span-8">
          <div className="glass-panel rounded-2xl aspect-[4/3] flex items-center justify-center overflow-hidden relative">
            {!imageUrl && !isGenerating && (
              <div className="text-center text-gray-500 flex flex-col items-center">
                <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
                <p>Your generated image will appear here.</p>
              </div>
            )}
            
            {isGenerating && (
              <div className="absolute inset-0 bg-bg-dark/50 flex flex-col items-center justify-center backdrop-blur-sm z-10">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-surface border-t-secondary rounded-full animate-spin" />
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                </div>
                <p className="mt-4 font-medium text-secondary animate-pulse">Crafting pixels...</p>
              </div>
            )}

            {imageUrl && !isGenerating && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative w-full h-full group">
                <img src={imageUrl} alt="Generated UI" className="w-full h-full object-contain" />
                
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a 
                    href={imageUrl} 
                    download={`sunokartel-${Date.now()}.png`}
                    aria-label="Download HD image"
                    className="p-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-xl hover:bg-black/80 transition-colors tooltip focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-secondary"
                    title="Download HD"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                  <Link 
                    to="/edit" 
                    state={{ imageToEdit: imageUrl }}
                    aria-label="Send image to editor"
                    className="p-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-xl hover:bg-black/80 transition-colors tooltip focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-secondary"
                    title="Send to Editor"
                  >
                    <Wand2 className="w-5 h-5" />
                  </Link>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Ad Modal */}
      {showAdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel p-8 max-w-md w-full rounded-2xl text-center">
            <h2 className="text-2xl font-bold mb-4">Want more free images?</h2>
            <p className="text-gray-300 mb-6">Watch a short ad to unlock another image generation, or add your API key for unlimited access.</p>
            
            {watchingAd ? (
               <div className="bg-black/50 aspect-video rounded-xl border border-surface-border flex items-center justify-center mb-6">
                 <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-secondary" />
                    <p className="text-sm font-medium">Playing ad...</p>
                 </div>
               </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button onClick={handleWatchAd} className="neon-button w-full">Watch Ad</button>
                <Link to="/settings" className="px-6 py-3 rounded-full border border-surface-border w-full text-gray-300 hover:text-white hover:bg-surface transition-colors">Add API Key</Link>
                <button onClick={() => setShowAdModal(false)} className="text-sm text-gray-500 hover:text-white mt-2">Cancel</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Generate;
