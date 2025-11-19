import React from 'react';
import { Type as TypeIcon } from 'lucide-react';

interface TextControlsProps {
  topText: string;
  setTopText: (text: string) => void;
  bottomText: string;
  setBottomText: (text: string) => void;
}

export const TextControls: React.FC<TextControlsProps> = ({
  topText,
  setTopText,
  bottomText,
  setBottomText
}) => {
  return (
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
  );
};
