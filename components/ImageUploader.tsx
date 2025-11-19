import React from 'react';
import { Upload, Image as ImageIcon, History } from 'lucide-react';
import { MemeTemplate, MemeHistoryItem } from '../types';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
  history: MemeHistoryItem[];
  onHistorySelect: (item: MemeHistoryItem) => void;
}

const TRENDING_TEMPLATES: MemeTemplate[] = [
  { id: '1', name: 'Disaster Girl', url: 'https://picsum.photos/id/10/500/500' },
  { id: '2', name: 'Distracted Boyfriend', url: 'https://picsum.photos/id/20/500/500' },
  { id: '3', name: 'Two Buttons', url: 'https://picsum.photos/id/30/500/500' },
  { id: '4', name: 'Change My Mind', url: 'https://picsum.photos/id/40/500/500' },
];

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, history, onHistorySelect }) => {
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onImageSelect(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Convert URL to base64 for consistency
  const selectTemplate = async (url: string) => {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                onImageSelect(reader.result);
            }
        };
        reader.readAsDataURL(blob);
      } catch (e) {
          console.error("Error fetching template", e);
      }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-10 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-pink-500 font-meme tracking-wide">
          MemeGen AI
        </h1>
        <p className="text-gray-400">Create hilarious memes in seconds with the power of Gemini.</p>
      </div>

      {/* Upload Section */}
      <div className="bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-2xl p-12 text-center hover:border-brand-500 transition-colors group shadow-lg shadow-black/20">
        <input 
          type="file" 
          id="file-upload" 
          className="hidden" 
          accept="image/*"
          onChange={handleFileChange}
        />
        <label 
          htmlFor="file-upload" 
          className="cursor-pointer flex flex-col items-center justify-center gap-4"
        >
          <div className="p-4 bg-gray-800 rounded-full group-hover:bg-gray-700 transition-colors">
            <Upload className="w-8 h-8 text-brand-500" />
          </div>
          <div>
            <p className="text-xl font-semibold text-white">Upload an image</p>
            <p className="text-sm text-gray-400 mt-1">JPG, PNG or GIF</p>
          </div>
        </label>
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

      {/* Trending Templates */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-gray-300">
          <ImageIcon className="w-5 h-5" />
          <h2 className="font-semibold uppercase tracking-wider text-sm">Trending Templates</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TRENDING_TEMPLATES.map((template) => (
            <button
              key={template.id}
              onClick={() => selectTemplate(template.url)}
              className="relative aspect-square rounded-xl overflow-hidden group focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <img 
                src={template.url} 
                alt={template.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white font-semibold text-sm">Use Template</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};