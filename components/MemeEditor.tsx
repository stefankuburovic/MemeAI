import React, { useState, useRef, useEffect } from 'react';
import { Wand2, Download, Type as TypeIcon, Sparkles, Settings2, Image as ImageIcon, Languages, RefreshCw, Share2, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import Button from './Button';
import { generateMagicCaptions, editMemeImage } from '../services/geminiService';
import { LoadingState, MemeHistoryItem } from '../types';

interface MemeEditorProps {
  initialImage: string;
  initialTopText?: string;
  initialBottomText?: string;
  onBack: () => void;
  onSave: (item: Omit<MemeHistoryItem, 'id' | 'timestamp'>) => void;
}

const EUROPEAN_LANGUAGES = [
  "Albanian", "Basque", "Belarusian", "Bosnian", "Bulgarian", "Catalan", 
  "Croatian", "Czech", "Danish", "Dutch", "English", "Estonian", "Finnish", 
  "French", "Galician", "German", "Greek", "Hungarian", "Icelandic", "Irish", 
  "Italian", "Latvian", "Lithuanian", "Macedonian", "Maltese", "Norwegian", 
  "Polish", "Portuguese", "Romanian", "Russian", "Serbian", "Slovak", 
  "Slovenian", "Spanish", "Swedish", "Ukrainian", "Welsh"
];

export const MemeEditor: React.FC<MemeEditorProps> = ({ 
    initialImage, 
    initialTopText = '', 
    initialBottomText = '', 
    onBack,
    onSave 
}) => {
  const [imageSrc, setImageSrc] = useState<string>(initialImage);
  const [topText, setTopText] = useState(initialTopText);
  const [bottomText, setBottomText] = useState(initialBottomText);
  const [captions, setCaptions] = useState<string[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [editPrompt, setEditPrompt] = useState('');
  
  // Style state
  const [fontSizeScale, setFontSizeScale] = useState(1.0);
  const [fontFamily, setFontFamily] = useState('Oswald');
  const [textEffect, setTextEffect] = useState<'outline' | 'shadow' | 'glow'>('outline');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [language, setLanguage] = useState('English');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Helper to extract pure base64
  const getBase64Data = (dataUrl: string) => {
    return dataUrl.split(',')[1] || dataUrl;
  };

  const handleGenerateCaptions = async (append: boolean = false) => {
    setLoadingState(LoadingState.ANALYZING);
    try {
      const generatedCaptions = await generateMagicCaptions(getBase64Data(imageSrc), language);
      if (append) {
        setCaptions(prev => [...prev, ...generatedCaptions]);
      } else {
        setCaptions(generatedCaptions);
      }
    } catch (error) {
      console.error("Failed to generate captions", error);
      alert("Oops! Could not generate magic captions. Try again.");
    } finally {
      setLoadingState(LoadingState.IDLE);
    }
  };

  const applyCaption = (caption: string) => {
      // Smart split logic
      const words = caption.split(' ');
      if (words.length >= 8) {
          const mid = Math.ceil(words.length / 2);
          setTopText(words.slice(0, mid).join(' '));
          setBottomText(words.slice(mid).join(' '));
      } else {
          setTopText('');
          setBottomText(caption);
      }
  };

  const handleMagicEdit = async () => {
    if (!editPrompt.trim()) return;
    
    setLoadingState(LoadingState.EDITING);
    try {
      const newImageSrc = await editMemeImage(getBase64Data(imageSrc), editPrompt);
      if (newImageSrc) {
        setImageSrc(newImageSrc);
        setEditPrompt('');
        setCaptions([]); 
      }
    } catch (error) {
      console.error("Failed to edit image", error);
      alert("Could not edit the image. Please try a different prompt.");
    } finally {
      setLoadingState(LoadingState.IDLE);
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    
    onSave({
        imageSrc,
        topText,
        bottomText
    });

    // Detect iOS to handle download behavior differently
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    // Use toBlob for better mobile compatibility than toDataURL
    canvasRef.current.toBlob((blob) => {
        if (!blob) {
            console.error('Canvas to Blob conversion failed');
            return;
        }
        
        const url = URL.createObjectURL(blob);
        
        if (isIOS) {
            // On iOS, opening in a new tab allows the user to "Long Press -> Save to Photos"
            // This is often more reliable than the download attribute which can be ignored.
            const newWindow = window.open(url, '_blank');
            if (!newWindow) {
                 window.location.href = url; // Fallback if popup blocked
            }
        } else {
            // Standard download for Android / Desktop
            const link = document.createElement('a');
            link.download = `meme-gen-${Date.now()}.png`;
            link.href = url;
            
            // Appending to body is required for some mobile browsers
            document.body.appendChild(link);
            link.click();
            
            // Cleanup
            document.body.removeChild(link);
        }
        
        // Revoke URL after a small delay to ensure the download/open happened
        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }, 'image/png');
  };

  const handleShare = async () => {
    if (!canvasRef.current) return;

    onSave({
        imageSrc,
        topText,
        bottomText
    });

    try {
        const dataUrl = canvasRef.current.toDataURL('image/png');
        
        // 1. Try Web Share API with file (Best UX for Mobile)
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'meme.png', { type: 'image/png' });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: 'MemeGen AI',
                text: 'Check out my new meme!',
            });
            return;
        }

        // 2. Fallback: Copy Data URL (as requested for "simple data URL")
        await navigator.clipboard.writeText(dataUrl);
        alert("Shareable Data Link copied to clipboard!");
        
    } catch (error) {
        console.error("Share failed:", error);
        alert("Could not share the meme.");
    }
  };

  // Draw the meme on the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = imageSrc;
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      
      ctx.drawImage(img, 0, 0);

      // Configure Text Styles
      const baseFontSize = canvas.width / 10;
      const fontSize = Math.floor(baseFontSize * fontSizeScale);
      
      // Ensure font family string is valid for canvas
      ctx.font = `900 ${fontSize}px ${fontFamily}, sans-serif`; 
      
      // Alignment Configuration
      ctx.textAlign = textAlign;
      let x = canvas.width / 2;
      if (textAlign === 'left') x = canvas.width * 0.05;
      if (textAlign === 'right') x = canvas.width * 0.95;

      ctx.lineJoin = 'round';

      // Configure Text Effects
      // Reset shadows
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = 'transparent';
      ctx.fillStyle = 'white';

      if (textEffect === 'outline') {
          ctx.fillStyle = 'white';
          ctx.strokeStyle = 'black';
          ctx.lineWidth = Math.floor(fontSize / 8);
      } else if (textEffect === 'shadow') {
          ctx.fillStyle = 'white';
          ctx.shadowColor = 'rgba(0,0,0,0.8)';
          ctx.shadowBlur = 15;
          ctx.shadowOffsetX = 5;
          ctx.shadowOffsetY = 5;
          // Minimal stroke to keep edges crisp against similar backgrounds
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; 
          ctx.lineWidth = 2;
      } else if (textEffect === 'glow') {
          ctx.fillStyle = 'white';
          ctx.strokeStyle = '#ec4899'; // Pinkish neon
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ec4899';
          ctx.shadowBlur = 25;
      }

      const maxWidth = canvas.width * 0.90; // slightly safer margin
      const lineHeight = fontSize * 1.2;
      
      const getWrappedLines = (text: string): string[] => {
        if (!text) return [];
        const rawLines = text.toUpperCase().split('\n');
        const wrappedLines: string[] = [];

        for (const line of rawLines) {
            const words = line.split(' ');
            if (words.length === 0) continue;
            
            let currentLine = words[0];

            for (let i = 1; i < words.length; i++) {
                const word = words[i];
                const width = ctx.measureText(currentLine + " " + word).width;
                if (width < maxWidth) {
                    currentLine += " " + word;
                } else {
                    wrappedLines.push(currentLine);
                    currentLine = word;
                }
            }
            wrappedLines.push(currentLine);
        }
        return wrappedLines;
      };

      const drawLines = (lines: string[], y: number, anchor: 'top' | 'bottom') => {
          lines.forEach((line, i) => {
              let lineY = 0;
              if (anchor === 'top') {
                  ctx.textBaseline = 'top';
                  lineY = y + (i * lineHeight);
              } else {
                  ctx.textBaseline = 'bottom';
                  lineY = y - ((lines.length - 1 - i) * lineHeight);
              }
              
              // Always stroke first (for outline or glow stroke)
              if (textEffect !== 'shadow') {
                  ctx.strokeText(line, x, lineY);
              }
              // Fill text (draws the white part and applies shadow if set)
              ctx.fillText(line, x, lineY);
          });
      };

      if (topText) {
        const lines = getWrappedLines(topText);
        drawLines(lines, fontSize * 0.2, 'top'); 
      }

      if (bottomText) {
          const lines = getWrappedLines(bottomText);
          drawLines(lines, canvas.height - (fontSize * 0.2), 'bottom'); 
      }
    };
  }, [imageSrc, topText, bottomText, fontSizeScale, fontFamily, textEffect, textAlign]);


  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row">
      {/* Left Panel: Canvas/Preview */}
      <div className="flex-1 bg-gray-900 p-6 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-4 left-4 z-10">
            <Button variant="secondary" onClick={onBack} className="text-sm">
                ← Back
            </Button>
        </div>

        <div ref={containerRef} className="relative max-w-full max-h-[80vh] shadow-2xl shadow-black">
            <canvas ref={canvasRef} className="max-w-full max-h-[70vh] object-contain rounded-md" />
        </div>
        
      </div>

      {/* Right Panel: Controls */}
      <div className="w-full md:w-96 bg-gray-800 border-l border-gray-700 p-6 flex flex-col gap-6 overflow-y-auto md:h-screen">
        
        {/* Header */}
        <div className="space-y-1">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-500"/> 
                Editor Studio
            </h2>
            <p className="text-xs text-gray-400">Powered by Gemini 3 Pro & Flash Image</p>
        </div>

        {/* AI Tools Section */}
        <div className="space-y-4 border-b border-gray-700 pb-6">
            <h3 className="text-xs font-bold text-brand-400 uppercase tracking-wider">AI Tools</h3>
            
            {/* Magic Caption */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-gray-400" />
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-gray-800 text-xs text-white border border-gray-600 rounded px-2 py-1 flex-1 focus:ring-1 focus:ring-brand-500 outline-none scrollbar-thin"
                        disabled={loadingState !== LoadingState.IDLE}
                    >
                        {EUROPEAN_LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>{lang}</option>
                        ))}
                    </select>
                </div>
                <Button 
                    onClick={() => handleGenerateCaptions(false)} 
                    disabled={loadingState !== LoadingState.IDLE}
                    isLoading={loadingState === LoadingState.ANALYZING}
                    className="w-full text-sm py-2"
                    variant="secondary"
                    icon={<Wand2 className="w-4 h-4" />}
                >
                    Generate Magic Captions
                </Button>
            </div>

            {/* Caption Suggestions */}
            {captions.length > 0 && (
                <div className="space-y-2 animate-fade-in">
                    <div className="flex flex-col gap-2 max-h-32 overflow-y-auto pr-1 bg-gray-700/30 rounded-lg p-2">
                        {captions.map((caption, idx) => (
                            <button
                                key={idx}
                                onClick={() => applyCaption(caption)}
                                className="text-left p-2 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200 transition-colors border border-transparent hover:border-brand-500/50"
                            >
                                "{caption}"
                            </button>
                        ))}
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleGenerateCaptions(true)}
                        isLoading={loadingState === LoadingState.ANALYZING}
                        disabled={loadingState !== LoadingState.IDLE}
                        className="w-full text-xs text-gray-400 hover:text-white"
                        icon={<RefreshCw className="w-3 h-3" />}
                    >
                        Generate More
                    </Button>
                </div>
            )}

            {/* Image Editing Section */}
            <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-700 space-y-2">
                <label className="text-xs text-gray-300 font-semibold flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                    Edit Image
                </label>
                <div className="relative">
                    <textarea 
                        className="w-full bg-gray-800 border border-gray-600 rounded-md p-2 text-xs text-white focus:ring-1 focus:ring-brand-500 focus:outline-none pr-8 resize-none"
                        placeholder="Describe edit (e.g. 'Add sunglasses', 'Make it watercolor')"
                        rows={2}
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        disabled={loadingState !== LoadingState.IDLE}
                    />
                </div>
                <Button 
                    variant="primary" 
                    size="sm" 
                    onClick={handleMagicEdit} 
                    isLoading={loadingState === LoadingState.EDITING}
                    disabled={!editPrompt.trim() || loadingState !== LoadingState.IDLE}
                    className="w-full text-xs h-8"
                >
                    Apply Edit
                </Button>
            </div>
        </div>

        {/* Manual Text Controls */}
        <div className="space-y-4">
             <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase font-bold flex items-center gap-2">
                    <TypeIcon className="w-3 h-3" /> Top Text
                </label>
                <input 
                    type="text" 
                    value={topText}
                    onChange={(e) => setTopText(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    placeholder="TOP TEXT"
                />
             </div>

             <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase font-bold flex items-center gap-2">
                    <TypeIcon className="w-3 h-3" /> Bottom Text
                </label>
                <textarea 
                    value={bottomText}
                    onChange={(e) => setBottomText(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none resize-none"
                    placeholder="BOTTOM TEXT"
                    rows={2}
                />
             </div>
        </div>

        {/* Style Controls */}
        <div className="bg-gray-700/20 p-3 rounded-lg border border-gray-700 space-y-3">
            <div className="flex items-center gap-2 mb-2">
                <Settings2 className="w-3 h-3 text-brand-400" />
                <label className="text-xs text-gray-400 uppercase font-bold">Text Style</label>
            </div>
            
            <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 items-center">
                    <label className="text-xs text-gray-300 col-span-1">Font</label>
                    <select 
                        value={fontFamily}
                        onChange={(e) => setFontFamily(e.target.value)}
                        className="col-span-2 w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:ring-1 focus:ring-brand-500 outline-none"
                    >
                        <option value="Oswald">Oswald</option>
                        <option value="Impact">Impact</option>
                        <option value="Arial">Arial</option>
                        <option value='"Comic Sans MS", cursive'>Comic Sans</option>
                    </select>
                </div>
                
                <div className="grid grid-cols-3 gap-2 items-center">
                    <label className="text-xs text-gray-300 col-span-1">Effect</label>
                    <select 
                        value={textEffect}
                        onChange={(e) => setTextEffect(e.target.value as any)}
                        className="col-span-2 w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:ring-1 focus:ring-brand-500 outline-none"
                    >
                        <option value="outline">Classic Outline</option>
                        <option value="shadow">Drop Shadow</option>
                        <option value="glow">Neon Glow</option>
                    </select>
                </div>

                <div className="grid grid-cols-3 gap-2 items-center">
                    <label className="text-xs text-gray-300 col-span-1">Align</label>
                    <div className="col-span-2 flex bg-gray-800 rounded border border-gray-600 p-0.5">
                        <button 
                            onClick={() => setTextAlign('left')}
                            className={`flex-1 p-1 flex justify-center rounded text-white hover:bg-gray-700 ${textAlign === 'left' ? 'bg-gray-700 text-brand-400' : ''}`}
                            title="Left"
                        >
                            <AlignLeft className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => setTextAlign('center')}
                            className={`flex-1 p-1 flex justify-center rounded text-white hover:bg-gray-700 ${textAlign === 'center' ? 'bg-gray-700 text-brand-400' : ''}`}
                            title="Center"
                        >
                            <AlignCenter className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => setTextAlign('right')}
                            className={`flex-1 p-1 flex justify-center rounded text-white hover:bg-gray-700 ${textAlign === 'right' ? 'bg-gray-700 text-brand-400' : ''}`}
                            title="Right"
                        >
                            <AlignRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 items-center">
                     <label className="text-xs text-gray-300 col-span-1">Size</label>
                     <div className="col-span-2 flex items-center gap-2">
                        <span className="text-[10px] text-gray-500">A</span>
                        <input 
                            type="range" 
                            min="0.5" 
                            max="2.0" 
                            step="0.1" 
                            value={fontSizeScale}
                            onChange={(e) => setFontSizeScale(parseFloat(e.target.value))}
                            className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-brand-500"
                        />
                        <span className="text-xs text-gray-300">A</span>
                     </div>
                </div>
            </div>
        </div>

        <div className="mt-auto pt-6 flex gap-2">
            <Button 
                onClick={handleShare}
                variant="secondary"
                className="flex-1 py-3"
                icon={<Share2 className="w-5 h-5" />}
            >
                Share
            </Button>
            <Button 
                onClick={handleDownload} 
                className="flex-[2] py-3 text-lg"
                icon={<Download className="w-5 h-5" />}
            >
                Download
            </Button>
        </div>

      </div>
    </div>
  );
};