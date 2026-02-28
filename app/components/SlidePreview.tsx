'use client';

import { clsx } from 'clsx';
import { useRef, useEffect, useState } from 'react';
import SlideRenderer from './slides/SlideRenderer';
import { SlideData } from '@/lib/layout-selector';

interface SlidePreviewProps {
  slide: SlideData;
  index: number;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function SlidePreview({ slide, index, isSelected, onClick }: SlidePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.15);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setScale(entry.contentRect.width / 1280);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Thumbnails render purely from the SlideRenderer component natively now.

  const slideClass = clsx(
    'w-full border-2 rounded-lg cursor-pointer transition-all duration-200 overflow-hidden',
    'bg-white shadow-sm hover:shadow-md',
    {
      'border-blue-500 ring-2 ring-blue-200': isSelected,
      'border-gray-200 hover:border-gray-300': !isSelected,
    }
  );

  return (
    <div className="flex flex-col gap-1">
      <div
        ref={containerRef}
        className={slideClass + ' relative'}
        onClick={onClick}
        style={{ aspectRatio: '16/9' }}
      >
        {slide.title ? (
          <div style={{
            width: '1280px',
            height: '720px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0
          }}>
            <SlideRenderer slide={slide} index={index + 1} />
          </div>
        ) : (
          <div className="h-full flex flex-col justify-center p-2">
            <h3 className="font-medium mb-1 text-center truncate text-xs text-blue-700">
              {slide.title}
            </h3>
          </div>
        )}
      </div>
      <div className="text-center">
        <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
          {slide.layout ? `${slide.layout}` : `Slide ${index + 1}`}
        </span>
      </div>
    </div>
  );
}