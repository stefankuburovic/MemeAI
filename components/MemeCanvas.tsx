import React, { useEffect, forwardRef } from 'react';

interface MemeCanvasProps {
  imageSrc: string;
  topText: string;
  bottomText: string;
  fontSizeScale: number;
  fontFamily: string;
  textEffect: 'outline' | 'shadow' | 'glow';
  textAlign: 'left' | 'center' | 'right';
}

export const MemeCanvas = forwardRef<HTMLCanvasElement, MemeCanvasProps>(({
  imageSrc,
  topText,
  bottomText,
  fontSizeScale,
  fontFamily,
  textEffect,
  textAlign
}, ref) => {

  useEffect(() => {
    // We need to access the ref.current here. 
    // Since ref can be a function or an object, we handle the object case which is standard for useRef.
    const canvas = (ref as React.RefObject<HTMLCanvasElement>).current;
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
  }, [imageSrc, topText, bottomText, fontSizeScale, fontFamily, textEffect, textAlign, ref]);

  return (
    <canvas ref={ref} className="max-w-full max-h-[70vh] object-contain rounded-md" />
  );
});

MemeCanvas.displayName = 'MemeCanvas';
