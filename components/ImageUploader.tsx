import React, { useEffect, useState } from 'react';
import { Upload, History, Camera } from 'lucide-react';
import { MemeHistoryItem } from '../types';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
  history: MemeHistoryItem[];
  onHistorySelect: (item: MemeHistoryItem) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, history, onHistorySelect }) => {
  const [isMobile, setIsMobile] = useState(false);

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onImageSelect(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      // Check for mobile user agents
      const isMobileDevice = /android|avantgo|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od|ad)|iris|kindle|lge |maemo|midp|mmp|mobile|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|smartphone|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(userAgent);
      
      // Also check screen width as fallback/complement
      setIsMobile(isMobileDevice || window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            processFile(file);
            break; // Process only the first image found
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
      window.removeEventListener('resize', checkMobile);
    };
  }, [onImageSelect]);

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-10 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-pink-500 font-meme tracking-wide">
          MemeGen AI
        </h1>
        <p className="text-gray-400">Create hilarious memes in seconds with the power of Gemini.</p>
      </div>

      {/* Upload Options Container */}
      <div className={`grid grid-cols-1 ${isMobile ? 'md:grid-cols-2' : 'max-w-xl mx-auto'} gap-6`}>
        {/* File Upload / Paste Section */}
        <div className="bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-2xl p-8 text-center hover:border-brand-500 transition-colors group shadow-lg shadow-black/20 flex flex-col justify-center items-center h-64 relative overflow-hidden">
            <input 
            type="file" 
            id="file-upload" 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange}
            />
            <label 
            htmlFor="file-upload" 
            className="cursor-pointer flex flex-col items-center justify-center gap-4 w-full h-full z-10"
            >
            <div className="p-4 bg-gray-800 rounded-full group-hover:bg-gray-700 transition-colors">
                <Upload className="w-8 h-8 text-brand-500" />
            </div>
            <div>
                <p className="text-xl font-semibold text-white">Upload or Paste Image</p>
                <p className="text-sm text-gray-400 mt-1">JPG, PNG, GIF or Ctrl+V</p>
            </div>
            </label>
        </div>

        {/* Camera Section - Only visible on mobile */}
        {isMobile && (
            <div className="bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-2xl p-8 text-center hover:border-pink-500 transition-colors group shadow-lg shadow-black/20 flex flex-col justify-center items-center h-64 relative overflow-hidden">
                <input 
                type="file" 
                id="camera-upload" 
                className="hidden" 
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                />
                <label 
                htmlFor="camera-upload" 
                className="cursor-pointer flex flex-col items-center justify-center gap-4 w-full h-full z-10"
                >
                <div className="p-4 bg-gray-800 rounded-full group-hover:bg-gray-700 transition-colors">
                    <Camera className="w-8 h-8 text-pink-500" />
                </div>
                <div>
                    <p className="text-xl font-semibold text-white">Take a Photo</p>
                    <p className="text-sm text-gray-400 mt-1">Use your camera</p>
                </div>
                </label>
            </div>
        )}
      </div>

      {/* Recent Memes */}
      {history.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-400">
            <History className="w-5 h-5" />
            <h2 className="font-semibold uppercase tracking-wider text-sm">Recent Creations</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => onHistorySelect(item)}
                className="relative aspect-square rounded-lg overflow-hidden group border border-gray-700 hover:border-brand-500 transition-all"
              >
                <img 
                  src={item.imageSrc} 
                  alt="Recent meme"
                  className="w-full h-full object-cover"
                />
                {/* CSS Overlay for preview */}
                <div className="absolute inset-0 flex flex-col justify-between p-1 pointer-events-none">
                   <p className="text-[8px] font-meme text-white text-center drop-shadow-[0_1px_1px_rgba(0,0,0,1)] leading-tight truncate px-1">{item.topText}</p>
                   <p className="text-[8px] font-meme text-white text-center drop-shadow-[0_1px_1px_rgba(0,0,0,1)] leading-tight truncate px-1">{item.bottomText}</p>
                </div>
                <div className="absolute inset-0 bg-brand-900/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white font-semibold text-xs">Edit Again</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};