export interface MemeTemplate {
    id: string;
    url: string;
    name: string;
}

export interface GeneratedCaption {
    text: string;
}

export enum LoadingState {
    IDLE = 'IDLE',
    ANALYZING = 'ANALYZING', // Generating captions
    EDITING = 'EDITING', // Editing image
    GENERATING_VIDEO = 'GENERATING_VIDEO', // Creating video with TTS
}

export interface EditorState {
    imageUrl: string | null;
    topText: string;
    bottomText: string;
    selectedCaption: string | null;
}

export interface MemeHistoryItem {
    id: string;
    imageSrc: string;
    topText: string;
    bottomText: string;
    timestamp: number;
}