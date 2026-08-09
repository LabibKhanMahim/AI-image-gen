import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Stage, Layer, Image as KonvaImage, Rect, Transformer, Text, Line, Group } from 'react-konva';
import { Download, Upload, ZoomIn, ZoomOut, RotateCcw, Crop, Type, Paintbrush, Layers, Eraser, Wand2, Loader2, Undo, Redo, Save, Image as ImageIcon, SlidersHorizontal, Settings2, Trash2, Plus, Eye, EyeOff, Lock, Unlock, FolderPlus, ArrowUp, ArrowDown, Scan } from 'lucide-react';
import useImage from 'use-image';
import { useStore } from '../store/useStore';
import { analyzeImageForObjects, editImageWithGemini } from '../lib/gemini';
import { extractObjectLocally } from '../lib/bgRemoval';
import Konva from 'konva';

const Editor = () => {
  const location = useLocation();
  const initialImage = location.state?.imageToEdit || null;
  
  const [imageUrl, setImageUrl] = useState<string | null>(initialImage);
  const [imageObj] = useImage(imageUrl || '', 'anonymous');
  
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const imageNodeRef = useRef<any>(null);
  const smartMoveGroupRef = useRef<any>(null);
  const [stageWidth, setStageWidth] = useState(800);
  const [stageHeight, setStageHeight] = useState(600);
  const [isDragging, setIsDragging] = useState(false);
  
  // Viewport transforms
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  
  const [activeTool, setActiveTool] = useState<string>('select');
  const [activeTab, setActiveTab] = useState<'ai' | 'smart-move' | 'adjust' | 'layers'>('ai');
  const [aiPrompt, setAiPrompt] = useState('');
  const [recentPrompts, setRecentPrompts] = useState<string[]>([]);
  const [showPromptHistory, setShowPromptHistory] = useState(false);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [error, setError] = useState<string|null>(null);

  // Smart Analyze & Move state
  const [analyzedObjects, setAnalyzedObjects] = useState<any[]>([]);
  const [extractedObjects, setExtractedObjects] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Layer Management
  const [layerDefs, setLayerDefs] = useState<any[]>([
    { id: 'layer-1', name: 'Layer 1', visible: true, locked: false, isGroup: false },
    { id: 'bg-layer', name: 'Background', visible: true, locked: true, isGroup: false }
  ]);
  const [activeLayerId, setActiveLayerId] = useState('layer-1');

  // Drawing state
  const [lines, setLines] = useState<any[]>([]);
  const isDrawing = useRef(false);
  const [texts, setTexts] = useState<any[]>([]);
  
  // Settings
  const [brushSize, setBrushSize] = useState(5);
  const [brushColor, setBrushColor] = useState('#df4b26');
  
  // Filters
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [blurRadius, setBlurRadius] = useState(0);

  // History state for undo/redo
  const [history, setHistory] = useState<any[]>([{ lines: [], texts: [], layerDefs: [
    { id: 'layer-1', name: 'Layer 1', visible: true, locked: false, isGroup: false },
    { id: 'bg-layer', name: 'Background', visible: true, locked: true, isGroup: false }
  ] }]);
  const [historyStep, setHistoryStep] = useState(0);

  const { geminiApiKey, reveApiKey, freeImagesGenerated, maxFreeImages, incrementFreeImages } = useStore();
  const hasAistudioKey = !!process.env.API_KEY;
  const hasApiKey = !!geminiApiKey || !!reveApiKey || hasAistudioKey;

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setStageWidth(containerRef.current.offsetWidth);
        setStageHeight(containerRef.current.offsetHeight);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update image filters when they change
  useEffect(() => {
    if (imageNodeRef.current) {
      imageNodeRef.current.cache();
    }
  }, [brightness, contrast, blurRadius, imageObj]);

  const saveHistory = (newLines: any[], newTexts: any[], newLayerDefs?: any[]) => {
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push({ 
      lines: newLines, 
      texts: newTexts, 
      layerDefs: newLayerDefs ? [...newLayerDefs] : [...layerDefs] 
    });
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyStep === 0) return;
    const prev = history[historyStep - 1];
    setHistoryStep(historyStep - 1);
    setLines(prev.lines);
    setTexts(prev.texts);
    if (prev.layerDefs) setLayerDefs(prev.layerDefs);
  };

  const handleRedo = () => {
    if (historyStep === history.length - 1) return;
    const next = history[historyStep + 1];
    setHistoryStep(historyStep + 1);
    setLines(next.lines);
    setTexts(next.texts);
    if (next.layerDefs) setLayerDefs(next.layerDefs);
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
        resetState();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
        resetState();
      };
      reader.readAsDataURL(file);
    }
  };
  
  const resetState = () => {
    setScale(1);
    setRotation(0);
    setLines([]);
    setTexts([]);
    const initialLayers = [
      { id: 'layer-1', name: 'Layer 1', visible: true, locked: false, isGroup: false },
      { id: 'bg-layer', name: 'Background', visible: true, locked: true, isGroup: false }
    ];
    setLayerDefs(initialLayers);
    setActiveLayerId('layer-1');
    setHistory([{ lines: [], texts: [], layerDefs: initialLayers }]);
    setHistoryStep(0);
    setBrightness(0);
    setContrast(0);
    setBlurRadius(0);
  };

  const handleDownload = () => {
    if (!stageRef.current) return;
    const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = `sunokartel-edited-${Date.now()}.png`;
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAIEdit = async (customPrompt?: string) => {
    const promptToUse = customPrompt || aiPrompt;
    if (!imageUrl || !promptToUse.trim()) return;
    
    if (window.aistudio) {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
          // After selecting, it will either reload or we can just proceed
          // to try. We will proceed to try.
        }
      } catch (e) {
        console.warn("Error checking/requesting API key", e);
      }
    }
    
    if (!hasApiKey && freeImagesGenerated >= maxFreeImages) {
      setError("Daily free limit reached. Add your API key.");
      return;
    }

    setIsProcessingAI(true);
    setError(null);
    try {
      const mime = imageUrl.split(';')[0].split(':')[1] || 'image/png';
      
      // Hide the UI overylays temporarily to capture the clean image underneath before AI processing
      if (smartMoveGroupRef.current) smartMoveGroupRef.current.hide();
      const b64 = stageRef.current.toDataURL({ pixelRatio: 1 }); // Send canvas state
      if (smartMoveGroupRef.current) smartMoveGroupRef.current.show();
      
      const result = await editImageWithGemini(b64, mime, promptToUse, geminiApiKey);
      setImageUrl(result);
      if (!recentPrompts.includes(promptToUse)) {
         setRecentPrompts(prev => [promptToUse, ...prev].slice(0, 5));
      }
      if (!customPrompt) setAiPrompt('');
      resetState();
      if (!hasApiKey) incrementFreeImages();
    } catch (err: any) {
      const errMessage = err.message || JSON.stringify(err) || "Failed AI Edit";
      if (errMessage.includes('403') || errMessage.includes('PERMISSION_DENIED')) {
        setError("Missing permissions for image editing. Select a valid Google API Key.");
      } else {
        setError(errMessage);
      }
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleAnalyze = async () => {
    if (!imageUrl || !imageObj) return;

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

    setIsAnalyzing(true);
    setError(null);
    try {
      const mime = imageUrl.split(';')[0].split(':')[1] || 'image/png';
      const b64 = imageUrl; // Send original canvas or image? Base image is fine
      const result = await analyzeImageForObjects(b64, mime, geminiApiKey);
      if (result && result.objects) {
        setAnalyzedObjects(result.objects.map((obj: any, idx: number) => ({...obj, id: `analyzed-${idx}`})));
        setActiveTab('smart-move');
        setActiveTool('select');
      }
    } catch (err: any) {
      setError(err.message || "Failed to analyze image");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExtractObject = async (obj: any) => {
    if (!imageObj) return;
    
    setIsProcessingAI(true);
    try {
      // Map normalized coords [ymin, xmin, ymax, xmax] to actual pixels
      const [ymin, xmin, ymax, xmax] = obj.box;
      const y = (ymin / 1000) * imageObj.height;
      const x = (xmin / 1000) * imageObj.width;
      const h = ((ymax - ymin) / 1000) * imageObj.height;
      const w = ((xmax - xmin) / 1000) * imageObj.width;

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(imageObj, x, y, w, h, 0, 0, w, h);
      const croppedB64 = canvas.toDataURL('image/png');

      const transparentImageB64 = await extractObjectLocally(croppedB64);

      const imgElement = document.createElement('img');
      imgElement.src = transparentImageB64;
      await new Promise(resolve => imgElement.onload = resolve);

      const newExtracted = {
        id: `extracted-${Date.now()}`,
        label: obj.label,
        srcX: x, srcY: y, srcW: w, srcH: h,
        x: x, y: y,
        imageElement: imgElement,
      };
      
      setExtractedObjects([...extractedObjects, newExtracted]);
      setAnalyzedObjects(analyzedObjects.filter(o => o.id !== obj.id));
    } catch (err: any) {
      setError(err.message || "Failed to extract object with Remove.bg");
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleApplySmartMove = async () => {
    if (!imageObj || extractedObjects.length === 0) return;
    const obj = extractedObjects[0];

    const moveX = obj.x - obj.srcX;
    const moveY = obj.y - obj.srcY;

    const pctX = (moveX / imageObj.width) * 100;
    const pctY = (moveY / imageObj.height) * 100;

    let moveText = [];
    if (Math.abs(pctX) > 1.5) moveText.push(`${Math.abs(Math.round(pctX))}% to the ${pctX > 0 ? 'right' : 'left'}`);
    if (Math.abs(pctY) > 1.5) moveText.push(`${Math.abs(Math.round(pctY))}% ${pctY > 0 ? 'down' : 'up'}`);

    let prompt = "";
    if (moveText.length > 0) {
       prompt = `I want to move the "${obj.label}". Please remove it from its original position seamlessly, reconstructing the background perfectly so no hole is left. Then place the exact same "${obj.label}" ${moveText.join(' and ')} relative to its original spot. Ensure the lighting, shadows, and edges look 100% realistic and natural in the new position, and ensure there are no square background artifacts.`;
    } else {
       prompt = `Please enhance and perfect the "${obj.label}" in its current position, blending it naturally into the scene.`;
    }

    setExtractedObjects([]);
    await handleAIEdit(prompt);
  };

  // Drawing event handlers
  const handleMouseDown = (e: any) => {
    if (activeTool === 'text') {
      const activeLayer = layerDefs.find(l => l.id === activeLayerId);
      if (!activeLayer || activeLayer.locked || !activeLayer.visible) {
        alert("Select an unlocked, visible layer first.");
        return;
      }
      
      const pos = e.target.getStage().getPointerPosition();
      const textVal = prompt('Enter text:');
      if (textVal) {
        const newTexts = [...texts, { text: textVal, x: pos.x, y: pos.y, id: Date.now().toString(), color: brushColor, layerId: activeLayerId }];
        setTexts(newTexts);
        saveHistory(lines, newTexts);
      }
      setActiveTool('select');
      return;
    }

    if (activeTool !== 'erase' && activeTool !== 'paintbrush') return;
    
    const activeLayer = layerDefs.find(l => l.id === activeLayerId);
    if (!activeLayer || activeLayer.locked || !activeLayer.visible) return;

    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { tool: activeTool, size: brushSize, color: brushColor, points: [pos.x, pos.y], layerId: activeLayerId }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current) return;
    
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    let lastLine = lines[lines.length - 1];
    
    lastLine.points = lastLine.points.concat([point.x, point.y]);
    
    lines.splice(lines.length - 1, 1, lastLine);
    setLines(lines.concat());
  };

  const handleMouseUp = () => {
    if (isDrawing.current) {
      isDrawing.current = false;
      saveHistory(lines, texts);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-display font-bold">Image Editor</h1>
          <p className="text-sm text-gray-400">Professional editing with AI power</p>
        </div>
        <div className="flex gap-2">
           <label className="px-4 py-2 rounded-xl border border-surface-border bg-surface hover:bg-surface-border transition-colors cursor-pointer flex items-center gap-2 text-sm font-medium">
             <Upload className="w-4 h-4" /> Upload
             <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
           </label>
           <button onClick={handleDownload} disabled={!imageUrl} className="neon-button !py-2 !px-4 flex items-center gap-2 text-sm disabled:opacity-50">
             <Download className="w-4 h-4" /> Export HD
           </button>
        </div>
      </div>

      <div className="flex flex-1 gap-6 min-h-0">
        {/* Toolbar */}
        <div className="w-16 flex flex-col gap-2 glass-panel rounded-2xl p-2 items-center overflow-y-auto z-10">
           {[
             { id: 'select', icon: Paintbrush, title: 'Select/Move' },
             { id: 'crop', icon: Crop, title: 'Crop' },
             { id: 'paintbrush', icon: Paintbrush, title: 'Brush' },
             { id: 'text', icon: Type, title: 'Text' },
             { id: 'erase', icon: Eraser, title: 'Erase' },
           ].map((t, idx) => (
             <button 
               key={idx}
               onClick={() => setActiveTool(t.id)}
               className={`p-3 rounded-xl transition-all tooltip focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none ${activeTool === t.id ? 'bg-secondary/20 text-secondary' : 'hover:bg-surface text-gray-400 hover:text-white'}`}
               title={t.title}
               aria-label={t.title}
             >
               <t.icon className="w-5 h-5" />
             </button>
           ))}

           <div className="w-8 h-[1px] bg-surface-border my-2 shrink-0" />

           <button onClick={() => setScale(s => s * 1.1)} className="p-3 rounded-xl hover:bg-surface text-gray-400 hover:text-white shrink-0 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none" title="Zoom In" aria-label="Zoom In"><ZoomIn className="w-5 h-5" /></button>
           <button onClick={() => setScale(s => Math.max(0.1, s / 1.1))} className="p-3 rounded-xl hover:bg-surface text-gray-400 hover:text-white shrink-0 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none" title="Zoom Out" aria-label="Zoom Out"><ZoomOut className="w-5 h-5" /></button>
           <button onClick={() => setRotation(r => r + 90)} className="p-3 rounded-xl hover:bg-surface text-gray-400 hover:text-white shrink-0" title="Rotate" aria-label="Rotate clockwise"><RotateCcw className="w-5 h-5" /></button>
           
           <div className="w-8 h-[1px] bg-surface-border my-2 shrink-0" />
           <button onClick={handleUndo} disabled={historyStep === 0} className="p-3 rounded-xl hover:bg-surface text-gray-400 disabled:opacity-30 shrink-0 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none" title="Undo" aria-label="Undo"><Undo className="w-5 h-5" /></button>
           <button onClick={handleRedo} disabled={historyStep === history.length - 1} className="p-3 rounded-xl hover:bg-surface text-gray-400 disabled:opacity-30 shrink-0" title="Redo" aria-label="Redo"><Redo className="w-5 h-5" /></button>
        </div>

        {/* Canvas Area */}
        <div 
          className={`flex-1 glass-panel rounded-2xl border ${isDragging ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-surface-border bg-black/50'} overflow-hidden flex items-center justify-center relative transition-all duration-200`} 
          ref={containerRef}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileDrop(e); }}
        >
          {isDragging && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
              <div className="glass-panel p-8 rounded-2xl flex flex-col items-center">
                <Upload className="w-12 h-12 text-primary mb-4 animate-bounce" />
                <h3 className="text-xl font-bold font-display">Drop image here</h3>
                <p className="text-gray-400 text-sm">to start editing</p>
              </div>
            </div>
          )}
          {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-3 rounded-xl z-20 shadow-lg text-sm flex flex-col items-center gap-2">
              <span>{error}</span>
              {error.includes('permissions') && window.aistudio && (
                <button 
                  onClick={async () => {
                     await window.aistudio?.openSelectKey();
                     setError(null);
                  }}
                  className="px-3 py-1 bg-black/20 hover:bg-black/40 transition-colors rounded-lg text-xs font-bold"
                >
                  Select API Key
                </button>
              )}
            </div>
          )}
          {!imageUrl && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
               <ImageIcon className="w-16 h-16 mb-4 opacity-30" />
               <p>Upload an image or generate one to start editing.</p>
            </div>
          )}
          {imageUrl && (
            <Stage 
               width={stageWidth} 
               height={stageHeight} 
               ref={stageRef}
               onMouseDown={handleMouseDown}
               onMousemove={handleMouseMove}
               onMouseup={handleMouseUp}
               onTouchStart={handleMouseDown}
               onTouchMove={handleMouseMove}
               onTouchEnd={handleMouseUp}
               className={activeTool === 'text' ? 'cursor-text' : (activeTool === 'erase' || activeTool === 'paintbrush') ? 'cursor-crosshair' : 'cursor-default'}
            >
              <Layer>
                {imageObj && (
                  <Group
                    x={stageWidth / 2} 
                    y={stageHeight / 2}
                    offsetX={imageObj.width / 2}
                    offsetY={imageObj.height / 2}
                    scaleX={scale}
                    scaleY={scale}
                    rotation={rotation}
                    draggable={activeTool === 'select' || activeTool === 'crop'}
                  >
                    {(() => {
                      const renderingLayers = [...layerDefs].reverse();
                      return renderingLayers.map((layer) => {
                        if (!layer.visible) return null;
                        return (
                          <Group key={layer.id}>
                          {layer.id === 'bg-layer' && (
                            <KonvaImage 
                              image={imageObj}
                              ref={imageNodeRef}
                              filters={[Konva.Filters.Brighten, Konva.Filters.Contrast, Konva.Filters.Blur]}
                              brightness={brightness}
                              contrast={contrast}
                              blurRadius={blurRadius}
                              listening={!layer.locked}
                            />
                          )}
                          {lines.filter(l => (l.layerId || 'layer-1') === layer.id).map((line, i) => (
                            <Line
                              key={`line-${i}`}
                              points={line.points}
                              stroke={line.tool === 'erase' ? 'rgba(0,0,0,1)' : line.color}
                              strokeWidth={line.tool === 'erase' ? line.size * 2 : line.size}
                              tension={0.5}
                              lineCap="round"
                              lineJoin="round"
                              listening={!layer.locked}
                              globalCompositeOperation={
                                line.tool === 'erase' ? 'destination-out' : 'source-over'
                              }
                            />
                          ))}
                          {texts.filter(t => (t.layerId || 'layer-1') === layer.id).map((text, i) => (
                            <Text
                              key={`text-${i}`}
                              text={text.text}
                              x={text.x - (stageWidth / 2 - imageObj.width / 2)}
                              y={text.y - (stageHeight / 2 - imageObj.height / 2)}
                              fontSize={24}
                              fill={text.color || "#ffffff"}
                              draggable={activeTool === 'select' && !layer.locked}
                              shadowColor="black"
                              shadowBlur={4}
                              shadowOffset={{ x: 2, y: 2 }}
                              shadowOpacity={0.5}
                              listening={!layer.locked}
                            />
                          ))}
                        </Group>
                      );
                    })})()}
                    
                    <Group key="smart-move-layers" ref={smartMoveGroupRef}>
                      {extractedObjects.map((obj) => (
                        <Group key={obj.id}>
                          <Rect
                            x={obj.srcX}
                            y={obj.srcY}
                            width={obj.srcW}
                            height={obj.srcH}
                            fill="rgba(0,0,0,0.4)"
                            dash={[4, 4]}
                            stroke="rgba(255,255,255,0.5)"
                            strokeWidth={1}
                          />
                          <KonvaImage
                            image={obj.imageElement || imageObj}
                            x={obj.x}
                            y={obj.y}
                            width={obj.srcW}
                            height={obj.srcH}
                            draggable={activeTool === 'select'}
                            onDragEnd={(e) => {
                              const node = e.target;
                              setExtractedObjects(objs => objs.map(o => o.id === obj.id ? { ...o, x: node.x(), y: node.y() } : o));
                            }}
                          />
                          <Rect
                            x={obj.x}
                            y={obj.y}
                            width={obj.srcW}
                            height={obj.srcH}
                            stroke="#08F7FE"
                            strokeWidth={1}
                            dash={[2, 2]}
                            listening={false}
                          />
                        </Group>
                      ))}
                    </Group>
                  </Group>
                )}
              </Layer>
            </Stage>
          )}
          
          {isProcessingAI && (
            <div className="absolute inset-0 bg-bg-dark/50 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
               <Loader2 className="w-8 h-8 text-secondary animate-spin mb-4" />
               <span className="font-medium">AI Magic in progress...</span>
            </div>
          )}
        </div>

         {/* Right Sidebar - Tools */}
        <div className="w-80 glass-panel rounded-2xl flex flex-col overflow-hidden">
           <div className="flex border-b border-surface-border">
             <button 
               onClick={() => setActiveTab('ai')}
               className={`flex-1 py-4 text-xs font-bold flex flex-col items-center justify-center gap-1 border-b-2 transition-colors ${activeTab === 'ai' ? 'border-primary text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             >
               <Wand2 className="w-4 h-4" /> AI Magic
             </button>
             <button 
               onClick={() => setActiveTab('smart-move')}
               className={`flex-1 py-4 text-xs font-bold flex flex-col items-center justify-center gap-1 border-b-2 transition-colors ${activeTab === 'smart-move' ? 'border-[#08F7FE] text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             >
               <Scan className="w-4 h-4" /> Smart
             </button>
             <button 
               onClick={() => setActiveTab('adjust')}
               className={`flex-1 py-4 text-xs font-bold flex flex-col items-center justify-center gap-1 border-b-2 transition-colors ${activeTab === 'adjust' ? 'border-secondary text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             >
               <SlidersHorizontal className="w-4 h-4" /> Adjust
             </button>
             <button 
               onClick={() => setActiveTab('layers')}
               className={`flex-1 py-4 text-xs font-bold flex flex-col items-center justify-center gap-1 border-b-2 transition-colors ${activeTab === 'layers' ? 'border-white text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             >
               <Layers className="w-4 h-4" /> Layers
             </button>
           </div>
           
           <div className="p-4 flex-1 overflow-y-auto space-y-6">
             {activeTab === 'ai' && (
               <div className="space-y-4">
                 <div className="p-4 rounded-xl bg-surface border border-surface-border">
                   <div className="flex justify-between items-center mb-2">
                     <h4 className="text-sm font-medium">Prompt Edit (Inpaint/Overall)</h4>
                     {recentPrompts.length > 0 && (
                       <button 
                         onClick={() => setShowPromptHistory(!showPromptHistory)}
                         className="text-xs text-gray-400 hover:text-white transition-colors"
                       >
                         {showPromptHistory ? 'Hide History' : 'History'}
                       </button>
                     )}
                   </div>
                   
                   {showPromptHistory && recentPrompts.length > 0 && (
                     <div className="mb-3 flex flex-col gap-1">
                       {recentPrompts.map((rp, i) => (
                         <button 
                           key={i} 
                           onClick={() => { setAiPrompt(rp); setShowPromptHistory(false); }}
                           className="text-left text-xs p-2 rounded bg-surface-border/50 hover:bg-surface-border text-gray-300 truncate transition-colors"
                         >
                           {rp}
                         </button>
                       ))}
                     </div>
                   )}
                   
                   <textarea 
                     className="glass-input text-sm min-h-[100px] mb-1"
                     placeholder="e.g. Turn the sky into a galaxy..."
                     value={aiPrompt}
                     maxLength={500}
                     onChange={e => setAiPrompt(e.target.value)}
                     disabled={!imageUrl || isProcessingAI}
                   />
                   
                   <div className="flex justify-between items-center mb-3">
                     <div className="flex gap-2 overflow-x-auto hide-scrollbar">
                       {["Cyberpunk", "Oil painting", "Golden hour"].map(p => (
                          <button 
                            key={p} 
                            onClick={() => setAiPrompt(p)}
                            className="whitespace-nowrap px-2 py-1 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-gray-300 transition-colors"
                          >
                            {p}
                          </button>
                       ))}
                     </div>
                     <span className={`text-xs ml-2 whitespace-nowrap ${aiPrompt.length >= 490 ? 'text-red-400' : 'text-gray-500'}`}>
                       {aiPrompt.length}/500
                     </span>
                   </div>

                   <button 
                     onClick={() => handleAIEdit()}
                     disabled={!imageUrl || !aiPrompt.trim() || isProcessingAI}
                     className="neon-button w-full !py-2 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                   >
                     {isProcessingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />} Apply
                   </button>
                 </div>
                 
                 <div className="p-4 rounded-xl bg-surface border border-surface-border hover:bg-surface-border transition-colors">
                   <h4 className="text-sm font-medium mb-2">Remove Background</h4>
                   <button 
                      onClick={() => handleAIEdit("Remove the background and keep only the main subject on a solid white background")}
                      disabled={!imageUrl || isProcessingAI}
                      className="w-full py-2 rounded-xl border border-surface-border bg-black/40 text-sm hover:text-white disabled:opacity-50 transition-colors"
                    >
                      Remove BG
                    </button>
                 </div>
                 
                 <div className="p-4 rounded-xl bg-surface border border-surface-border hover:bg-surface-border transition-colors">
                   <h4 className="text-sm font-medium mb-2">AI Outpaint / Expand</h4>
                   <button 
                      onClick={() => handleAIEdit("Zoom out and seamlessly expand the background to make the image slightly wider while preserving the artistic style.")}
                      disabled={!imageUrl || isProcessingAI}
                      className="w-full py-2 rounded-xl border border-surface-border bg-black/40 text-sm hover:text-white disabled:opacity-50 transition-colors"
                    >
                      Expand Image
                    </button>
                 </div>
               </div>
             )}
             
              {activeTab === 'smart-move' && (
               <div className="space-y-4">
                 <div className="p-4 rounded-xl bg-surface border border-surface-border">
                   <h4 className="text-sm font-bold flex items-center gap-2 mb-2 text-[#08F7FE]">
                     <Scan className="w-4 h-4" /> Smart Extract & Move
                   </h4>
                   <p className="text-xs text-gray-400 mb-4">
                     Analyze image, extract parts into layers, and let AI blend them automatically.
                   </p>
                   
                   <button 
                     onClick={handleAnalyze}
                     disabled={!imageUrl || isAnalyzing}
                     className="w-full py-2 rounded-xl bg-[#08F7FE]/20 text-[#08F7FE] hover:bg-[#08F7FE]/30 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors mb-4"
                   >
                     {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scan className="w-4 h-4" />} Analyze Image
                   </button>
                   
                   {analyzedObjects.length > 0 && (
                     <div className="mt-4">
                       <h5 className="text-xs font-bold text-gray-300 mb-2">Detected Objects</h5>
                       <div className="flex flex-col gap-2">
                         {analyzedObjects.map(obj => (
                           <div key={obj.id} className="flex items-center justify-between bg-black/30 p-2 rounded-lg border border-white/5">
                             <span className="text-xs text-gray-300 truncate pr-2" title={obj.label}>{obj.label}</span>
                             <div className="flex gap-1 shrink-0">
                               <button
                                 disabled={isProcessingAI}
                                 onClick={() => {
                                     const p = `Erase the "${obj.label}" from the image completely. Fill the missing area perfectly with a realistic background that seamlessly matches the surroundings.`;
                                     handleAIEdit(p);
                                     setAnalyzedObjects(objs => objs.filter(o => o.id !== obj.id));
                                 }}
                                 className="text-[10px] bg-red-500/20 hover:bg-red-500/40 text-red-300 px-2 py-1 rounded transition-colors disabled:opacity-50"
                               >
                                 Erase
                               </button>
                               <button
                                 onClick={() => handleExtractObject(obj)}
                                 className="text-[10px] bg-[#08F7FE]/20 hover:bg-[#08F7FE]/40 text-[#08F7FE] px-2 py-1 rounded transition-colors"
                               >
                                 Move
                               </button>
                             </div>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                   
                   {extractedObjects.length > 0 && (
                     <div className="mt-4 pt-4 border-t border-white/10">
                       <h5 className="text-xs font-bold text-[#08F7FE] mb-2">Extracted Layers</h5>
                       <p className="text-[10px] text-gray-400 mb-3">
                         Drag the bounding box to the desired location. Note: AI will automatically reconstruct the hole and naturally blend the exact object ignoring square edges!
                       </p>
                       <button
                         onClick={handleApplySmartMove}
                         disabled={isProcessingAI}
                         className="w-full py-2 rounded-xl bg-gradient-to-r from-[#08F7FE] to-blue-500 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                       >
                         {isProcessingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />} Apply AI Blend
                       </button>
                     </div>
                   )}
                 </div>
               </div>
             )}

             {activeTab === 'adjust' && (
               <div className="space-y-6">
                 <div>
                   <h4 className="text-sm font-bold flex items-center gap-2 mb-4 text-gray-300">
                     <Settings2 className="w-4 h-4" /> Filters
                   </h4>
                   
                   <div className="space-y-4">
                     <div>
                       <div className="flex justify-between text-xs mb-1 text-gray-400">
                         <span>Brightness</span>
                         <span>{Math.round(brightness * 100)}%</span>
                       </div>
                       <input 
                         type="range" min="-1" max="1" step="0.05" value={brightness}
                         onChange={(e) => setBrightness(parseFloat(e.target.value))}
                         className="w-full accent-secondary"
                       />
                     </div>
                     <div>
                       <div className="flex justify-between text-xs mb-1 text-gray-400">
                         <span>Contrast</span>
                         <span>{Math.round(contrast)}</span>
                       </div>
                       <input 
                         type="range" min="-100" max="100" step="1" value={contrast}
                         onChange={(e) => setContrast(parseFloat(e.target.value))}
                         className="w-full accent-secondary"
                       />
                     </div>
                     <div>
                       <div className="flex justify-between text-xs mb-1 text-gray-400">
                         <span>Blur</span>
                         <span>{blurRadius}px</span>
                       </div>
                       <input 
                         type="range" min="0" max="40" step="1" value={blurRadius}
                         onChange={(e) => setBlurRadius(parseFloat(e.target.value))}
                         className="w-full accent-secondary"
                       />
                     </div>
                   </div>
                 </div>
                 
                 <hr className="border-surface-border" />
                 
                 {/* Brush Settings */}
                 <div>
                   <h4 className="text-sm font-bold flex items-center gap-2 mb-4 text-gray-300">
                     <Paintbrush className="w-4 h-4" /> Brush Settings
                   </h4>
                   
                   <div className="space-y-4">
                     <div>
                       <div className="flex justify-between text-xs mb-1 text-gray-400">
                         <span>Size</span>
                         <span>{brushSize}px</span>
                       </div>
                       <input 
                         type="range" min="1" max="50" step="1" value={brushSize}
                         onChange={(e) => setBrushSize(parseInt(e.target.value))}
                         className="w-full accent-primary"
                       />
                     </div>
                     <div>
                       <div className="flex justify-between text-xs mb-2 text-gray-400">
                         <span>Color</span>
                       </div>
                       <div className="flex gap-2 flex-wrap">
                         {['#ffffff', '#000000', '#df4b26', '#FF2E93', '#08F7FE', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'].map(color => (
                           <button
                             key={color}
                             onClick={() => setBrushColor(color)}
                             className={`w-6 h-6 rounded-full border-2 ${brushColor === color ? 'border-white scale-110' : 'border-transparent'}`}
                             style={{ backgroundColor: color }}
                           />
                         ))}
                         <input 
                           type="color" 
                           value={brushColor}
                           onChange={(e) => setBrushColor(e.target.value)}
                           className="w-6 h-6 rounded-full cursor-pointer bg-transparent border-0 p-0 overflow-hidden"
                         />
                       </div>
                     </div>
                   </div>
                 </div>
               </div>
             )}

             {activeTab === 'layers' && (
               <div className="space-y-4">
                 <div className="flex justify-between items-center mb-4">
                   <h4 className="text-sm font-bold flex items-center gap-2 text-gray-300">
                     <Layers className="w-4 h-4" /> Layers
                   </h4>
                   <button 
                     onClick={() => {
                        const newLayer = { id: `layer-${Date.now()}`, name: `Layer ${layerDefs.length}`, visible: true, locked: false, isGroup: false };
                        const newLayerDefs = [newLayer, ...layerDefs];
                        setLayerDefs(newLayerDefs);
                        setActiveLayerId(newLayer.id);
                        saveHistory(lines, texts, newLayerDefs);
                     }}
                     className="text-xs flex items-center gap-1 bg-surface-border hover:bg-white/10 px-2 py-1 rounded transition-colors"
                   >
                     <Plus className="w-3 h-3" /> New
                   </button>
                 </div>
                 
                 <div className="flex flex-col gap-2">
                   {layerDefs.map((layer, index) => (
                     <div 
                       key={layer.id} 
                       className={`flex items-center justify-between p-2 rounded-xl border transition-colors ${activeLayerId === layer.id ? 'bg-primary/20 border-primary/50' : 'bg-surface border-surface-border hover:border-white/20'}`}
                       onClick={() => setActiveLayerId(layer.id)}
                     >
                       <div className="flex items-center gap-2 overflow-hidden cursor-pointer flex-1">
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             const newDefs = layerDefs.map(l => l.id === layer.id ? { ...l, visible: !l.visible } : l);
                             setLayerDefs(newDefs);
                             saveHistory(lines, texts, newDefs);
                           }}
                           className={`p-1 rounded hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none ${layer.visible ? 'text-gray-300' : 'text-gray-600'}`}
                           title={layer.visible ? "Hide layer" : "Show layer"}
                           aria-label={layer.visible ? "Hide layer" : "Show layer"}
                         >
                           {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                         </button>
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             const newDefs = layerDefs.map(l => l.id === layer.id ? { ...l, locked: !l.locked } : l);
                             setLayerDefs(newDefs);
                             saveHistory(lines, texts, newDefs);
                           }}
                           className={`p-1 rounded hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none ${layer.locked ? 'text-red-400' : 'text-gray-500'}`}
                           title={layer.locked ? "Unlock layer" : "Lock layer"}
                           aria-label={layer.locked ? "Unlock layer" : "Lock layer"}
                         >
                           {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                         </button>
                         <input 
                           type="text" 
                           value={layer.name}
                           onChange={(e) => {
                             const newDefs = layerDefs.map(l => l.id === layer.id ? { ...l, name: e.target.value } : l);
                             setLayerDefs(newDefs);
                             // Intentionally not saving to history for every keystroke to avoid clutter
                           }}
                           onBlur={(e) => {
                             const newDefs = layerDefs.map(l => l.id === layer.id ? { ...l, name: e.target.value } : l);
                             saveHistory(lines, texts, newDefs);
                           }}
                           className="bg-transparent border-none outline-none text-sm font-medium w-full truncate focus-visible:ring-1 focus-visible:ring-secondary focus-visible:bg-white/5 rounded px-1"
                           onClick={(e) => e.stopPropagation()}
                           aria-label="Layer name"
                         />
                       </div>
                       
                       <div className="flex items-center gap-1 shrink-0 ml-2">
                         <div className="flex flex-col">
                           <button 
                             disabled={index === 0}
                             onClick={(e) => {
                               e.stopPropagation();
                               if (index === 0) return;
                               const newDefs = [...layerDefs];
                               const temp = newDefs[index - 1];
                               newDefs[index - 1] = newDefs[index];
                               newDefs[index] = temp;
                               setLayerDefs(newDefs);
                               saveHistory(lines, texts, newDefs);
                             }}
                             className="p-0.5 text-gray-500 hover:text-white disabled:opacity-30 focus-visible:ring-1 focus-visible:ring-secondary focus-visible:outline-none"
                             title="Move layer up"
                             aria-label="Move layer up"
                           >
                             <ArrowUp className="w-3 h-3" />
                           </button>
                           <button 
                             disabled={index === layerDefs.length - 1}
                             onClick={(e) => {
                               e.stopPropagation();
                               if (index === layerDefs.length - 1) return;
                               const newDefs = [...layerDefs];
                               const temp = newDefs[index + 1];
                               newDefs[index + 1] = newDefs[index];
                               newDefs[index] = temp;
                               setLayerDefs(newDefs);
                               saveHistory(lines, texts, newDefs);
                             }}
                             className="p-0.5 text-gray-500 hover:text-white disabled:opacity-30 focus-visible:ring-1 focus-visible:ring-secondary focus-visible:outline-none"
                             title="Move layer down"
                             aria-label="Move layer down"
                           >
                             <ArrowDown className="w-3 h-3" />
                           </button>
                         </div>
                         {layer.id !== 'bg-layer' && index < layerDefs.length - 1 && layerDefs[index + 1].id !== 'bg-layer' && (
                           <button 
                             title="Merge Down"
                             aria-label="Merge Down"
                             onClick={(e) => {
                               e.stopPropagation();
                               const targetLayer = layerDefs[index + 1];
                               const newDefs = layerDefs.filter(l => l.id !== layer.id);
                               
                               const newLines = lines.map(l => l.layerId === layer.id ? { ...l, layerId: targetLayer.id } : l);
                               const newTexts = texts.map(t => t.layerId === layer.id ? { ...t, layerId: targetLayer.id } : t);
                               
                               setLayerDefs(newDefs);
                               setLines(newLines);
                               setTexts(newTexts);
                               if (activeLayerId === layer.id) setActiveLayerId(targetLayer.id);
                               saveHistory(newLines, newTexts, newDefs);
                             }}
                             className="p-1.5 rounded bg-surface border border-surface-border hover:bg-white/10 ml-1 transition-colors text-gray-400 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
                           >
                             <Layers className="w-3 h-3" />
                           </button>
                         )}
                         {layer.id !== 'bg-layer' && (
                           <button 
                             title="Delete layer"
                             aria-label="Delete layer"
                             onClick={(e) => {
                               e.stopPropagation();
                               if (confirm('Delete layer?')) {
                                  const newDefs = layerDefs.filter(l => l.id !== layer.id);
                                  setLayerDefs(newDefs);
                                  if (activeLayerId === layer.id) setActiveLayerId(newDefs[0]?.id);
                                  
                                  // Clean up elements associated with this layer
                                  const newLines = lines.filter(l => l.layerId !== layer.id);
                                  const newTexts = texts.filter(t => t.layerId !== layer.id);
                                  setLines(newLines);
                                  setTexts(newTexts);
                                  
                                  saveHistory(newLines, newTexts, newDefs);
                               }
                             }}
                             className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 ml-1 transition-colors focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                           >
                             <Trash2 className="w-3 h-3" />
                           </button>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;


