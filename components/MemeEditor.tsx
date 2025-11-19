import React, { useState, useRef } from 'react';
import { Sparkles, Download, Share2 } from 'lucide-react';
import Button from './Button';
import { generateMagicCaptions, editMemeImage } from '../services/geminiService';
import { LoadingState, MemeHistoryItem } from '../types';
import { MemeCanvas } from './MemeCanvas';
import { AITools } from './editor/AITools';
import { TextControls } from './editor/TextControls';
import { StyleControls } from './editor/StyleControls';

interface MemeEditorProps {
  initialImage: string;
  initialTopText?: string;
  initialBottomText?: string;
  onBack: () => void;
  onSave: (item: Omit<MemeHistoryItem, 'id' | 'timestamp'>) => void;
}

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
  const [tone, setTone] = useState('funny');

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Helper to extract pure base64
  const getBase64Data = (dataUrl: string) => {
    return dataUrl.split(',')[1] || dataUrl;
  };

  const handleGenerateCaptions = async (append: boolean = false) => {
    setLoadingState(LoadingState.ANALYZING);
    try {
      const generatedCaptions = await generateMagicCaptions(getBase64Data(imageSrc), language, tone);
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

        // 2. Fallback: Copy Data URL
        await navigator.clipboard.writeText(dataUrl);
        alert("Shareable Data Link copied to clipboard!");
        
    } catch (error) {
        console.error("Share failed:", error);
        alert("Could not share the meme.");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row">
      {/* Left Panel: Canvas/Preview */}
      <div className="flex-1 bg-gray-900 p-6 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-4 left-4 z-10">
            <Button variant="secondary" onClick={onBack} className="text-sm">
                ← Back
            </Button>
        </div>

        <div className="relative max-w-full max-h-[80vh] shadow-2xl shadow-black">
            <MemeCanvas 
                ref={canvasRef}
                imageSrc={imageSrc}
                topText={topText}
                bottomText={bottomText}
                fontSizeScale={fontSizeScale}
                fontFamily={fontFamily}
                textEffect={textEffect}
                textAlign={textAlign}
            />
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

        <AITools 
            language={language}
            setLanguage={setLanguage}
            tone={tone}
            setTone={setTone}
            loadingState={loadingState}
            handleGenerateCaptions={handleGenerateCaptions}
            captions={captions}
            applyCaption={applyCaption}
            editPrompt={editPrompt}
            setEditPrompt={setEditPrompt}
            handleMagicEdit={handleMagicEdit}
        />

        <TextControls 
            topText={topText}
            setTopText={setTopText}
            bottomText={bottomText}
            setBottomText={setBottomText}
        />

        <StyleControls 
            fontFamily={fontFamily}
            setFontFamily={setFontFamily}
            textEffect={textEffect}
            setTextEffect={setTextEffect}
            textAlign={textAlign}
            setTextAlign={setTextAlign}
            fontSizeScale={fontSizeScale}
            setFontSizeScale={setFontSizeScale}
        />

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
