import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { MemeEditor } from './components/MemeEditor';
import { MemeHistoryItem } from './types';

interface EditorConfig {
  imageSrc: string;
  topText: string;
  bottomText: string;
}

function App() {
  const [editorConfig, setEditorConfig] = useState<EditorConfig | null>(null);
  const [history, setHistory] = useState<MemeHistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('meme_history');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  const saveToHistory = (itemData: Omit<MemeHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: MemeHistoryItem = {
      ...itemData,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    const updatedHistory = [newItem, ...history].slice(0, 5); // Keep only last 5
    setHistory(updatedHistory);
    
    try {
      localStorage.setItem('meme_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Failed to save to localStorage (likely quota exceeded):", e);
    }
  };

  const handleImageSelect = (imageSrc: string) => {
    setEditorConfig({
      imageSrc,
      topText: '',
      bottomText: ''
    });
  };

  const handleHistorySelect = (item: MemeHistoryItem) => {
    setEditorConfig({
      imageSrc: item.imageSrc,
      topText: item.topText,
      bottomText: item.bottomText
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-brand-500 selection:text-white">
      {editorConfig ? (
        <MemeEditor 
          initialImage={editorConfig.imageSrc}
          initialTopText={editorConfig.topText}
          initialBottomText={editorConfig.bottomText}
          onBack={() => setEditorConfig(null)} 
          onSave={saveToHistory}
        />
      ) : (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-screen relative">
           <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
               <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-600/20 rounded-full blur-[120px]"></div>
               <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"></div>
           </div>
           <div className="z-10 w-full py-12">
              <ImageUploader 
                onImageSelect={handleImageSelect} 
                history={history}
                onHistorySelect={handleHistorySelect}
              />
           </div>
        </div>
      )}
    </div>
  );
}

export default App;