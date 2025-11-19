import React from 'react';
import { Settings2, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

interface StyleControlsProps {
  fontFamily: string;
  setFontFamily: (font: string) => void;
  textEffect: 'outline' | 'shadow' | 'glow';
  setTextEffect: (effect: 'outline' | 'shadow' | 'glow') => void;
  textAlign: 'left' | 'center' | 'right';
  setTextAlign: (align: 'left' | 'center' | 'right') => void;
  fontSizeScale: number;
  setFontSizeScale: (scale: number) => void;
}

export const StyleControls: React.FC<StyleControlsProps> = ({
  fontFamily,
  setFontFamily,
  textEffect,
  setTextEffect,
  textAlign,
  setTextAlign,
  fontSizeScale,
  setFontSizeScale
}) => {
  return (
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
  );
};
