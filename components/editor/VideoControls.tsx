import React from 'react';
import { Video, Mic } from 'lucide-react';
import Button from '../Button';
import { LoadingState } from '../../types';

interface VideoControlsProps {
  voice: string;
  setVoice: (voice: string) => void;
  handleGenerateVideo: () => void;
  loadingState: LoadingState;
}

const VOICES = [
    { id: 'Puck', name: 'Puck (Male, Playful)' },
    { id: 'Charon', name: 'Charon (Male, Deep)' },
    { id: 'Kore', name: 'Kore (Female, Calm)' },
    { id: 'Fenrir', name: 'Fenrir (Male, Intense)' },
    { id: 'Zephyr', name: 'Zephyr (Female, Soft)' },
];

export const VideoControls: React.FC<VideoControlsProps> = ({
  voice,
  setVoice,
  handleGenerateVideo,
  loadingState
}) => {
  return (
    <div className="bg-gray-700/20 p-3 rounded-lg border border-gray-700 space-y-3">
        <div className="flex items-center gap-2 mb-2">
            <Video className="w-3 h-3 text-pink-500" />
            <label className="text-xs text-gray-400 uppercase font-bold">Video & Voice</label>
        </div>

        <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 items-center">
                <label className="text-xs text-gray-300 col-span-1 flex items-center gap-1">
                    <Mic className="w-3 h-3" /> Voice
                </label>
                <select 
                    value={voice}
                    onChange={(e) => setVoice(e.target.value)}
                    className="col-span-2 w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:ring-1 focus:ring-brand-500 outline-none"
                >
                    {VOICES.map(v => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                </select>
            </div>

            <Button 
                variant="primary"
                onClick={handleGenerateVideo}
                isLoading={loadingState === LoadingState.GENERATING_VIDEO}
                disabled={loadingState !== LoadingState.IDLE}
                className="w-full text-xs py-2 bg-pink-600 hover:bg-pink-500"
                icon={<Video className="w-3 h-3" />}
            >
                Generate Video
            </Button>
        </div>
    </div>
  );
};