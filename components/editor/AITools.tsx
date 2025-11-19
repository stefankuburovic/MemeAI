import React from 'react';
import { Wand2, Languages, Smile, RefreshCw, ImageIcon } from 'lucide-react';
import Button from '../Button';
import { LoadingState } from '../../types';

interface AIToolsProps {
  language: string;
  setLanguage: (lang: string) => void;
  tone: string;
  setTone: (tone: string) => void;
  loadingState: LoadingState;
  handleGenerateCaptions: (append: boolean) => void;
  captions: string[];
  applyCaption: (caption: string) => void;
  editPrompt: string;
  setEditPrompt: (prompt: string) => void;
  handleMagicEdit: () => void;
}

const EUROPEAN_LANGUAGES = [
  "Albanian", "Basque", "Belarusian", "Bosnian", "Bulgarian", "Catalan", 
  "Croatian", "Czech", "Danish", "Dutch", "English", "Estonian", "Finnish", 
  "French", "Galician", "German", "Greek", "Hungarian", "Icelandic", "Irish", 
  "Italian", "Latvian", "Lithuanian", "Macedonian", "Maltese", "Norwegian", 
  "Polish", "Portuguese", "Romanian", "Russian", "Serbian", "Slovak", 
  "Slovenian", "Spanish", "Swedish", "Ukrainian", "Welsh"
];

const MEME_TONES = [
  "funny",
  "sarcastic",
  "wholesome",
  "absurd",
  "cynical",
  "intellectual",
  "motivational"
];

export const AITools: React.FC<AIToolsProps> = ({
  language,
  setLanguage,
  tone,
  setTone,
  loadingState,
  handleGenerateCaptions,
  captions,
  applyCaption,
  editPrompt,
  setEditPrompt,
  handleMagicEdit
}) => {
  return (
    <div className="space-y-4 border-b border-gray-700 pb-6">
      <h3 className="text-xs font-bold text-brand-400 uppercase tracking-wider">AI Tools</h3>
      
      {/* Magic Caption */}
      <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 bg-gray-900 border border-gray-600 rounded px-2 py-1">
                  <Languages className="w-3 h-3 text-gray-400 flex-shrink-0" />
                  <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-transparent text-xs text-white flex-1 outline-none w-full cursor-pointer"
                      disabled={loadingState !== LoadingState.IDLE}
                  >
                      {EUROPEAN_LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>{lang}</option>
                      ))}
                  </select>
              </div>
              <div className="flex items-center gap-2 bg-gray-900 border border-gray-600 rounded px-2 py-1">
                  <Smile className="w-3 h-3 text-gray-400 flex-shrink-0" />
                  <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="bg-transparent text-xs text-white flex-1 outline-none capitalize w-full cursor-pointer"
                      disabled={loadingState !== LoadingState.IDLE}
                  >
                      {MEME_TONES.map((t) => (
                          <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                      ))}
                  </select>
              </div>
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
              <div className="flex flex-col gap-2 max-h-32 overflow-y-auto pr-1 bg-gray-700/30 rounded-lg p-2 scrollbar-thin">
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
  );
};
