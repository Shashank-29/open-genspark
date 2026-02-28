'use client';

import { useState, useEffect, useRef } from 'react';
import { FiDownload, FiRefreshCw, FiSliders, FiZap, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import SlidePreview from './SlidePreview';
import SlideRenderer from './slides/SlideRenderer';
import { SlideData } from '@/lib/layout-selector';

interface ProxyModel {
  id: string;
  name: string;
  family: string;
  maxInputTokens: number;
}

interface PPTCreatorProps {
  initialSlides?: SlideData[];
  userId?: string | null;
  models?: ProxyModel[];
}

export default function PPTCreator({ initialSlides = [], userId, models: initialModels = [] }: PPTCreatorProps) {
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState(5);
  const [style, setStyle] = useState('professional');
  const [slides, setSlides] = useState<SlideData[]>(initialSlides);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState('');
  const [agentStatus, setAgentStatus] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const mainIframeContainerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(1);

  const [models, setModels] = useState<ProxyModel[]>(initialModels);

  useEffect(() => {
    async function fetchModels() {
      if (models.length > 0) return;
      try {
        const res = await fetch('/api/models');
        if (res.ok) {
          const data = await res.json();
          if (data.models && data.models.length > 0) {
            setModels(data.models);
            setSelectedModel(data.models[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to fetch models", err);
      }
    }
    fetchModels();
  }, [models.length]);

  useEffect(() => {
    if (models.length > 0 && !selectedModel) {
      setSelectedModel(models[0].id);
    }
  }, [models, selectedModel]);

  useEffect(() => {
    if (!mainIframeContainerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setPreviewScale(entry.contentRect.width / 1280);
      }
    });
    observer.observe(mainIframeContainerRef.current);
    return () => observer.disconnect();
  }, [slides.length, selectedSlide]);

  // Render the selected slide natively using React components
  // No iframe needed anymore!

  const generateSlides = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic for your presentation');
      return;
    }

    setIsGenerating(true);
    setError('');
    setAgentStatus('🔍 Agent 1/4: Researching topic...');

    try {
      const response = await fetch('/api/generate-slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          content: topic.trim(),
          slideCount,
          style,
          model: selectedModel || undefined,
        }),
      });

      if (!response.ok) {
        let errData;
        try {
          errData = await response.json();
        } catch {
          throw new Error('An unexpected server error occurred.');
        }
        throw new Error(errData.details || errData.error || 'Failed to generate slides');
      }

      setAgentStatus('✨ Rendering slides...');
      const data = await response.json();
      setSlides(data.slides);
      setSelectedSlide(0);
      setAgentStatus('');
    } catch (err: any) {
      setError(err.message || 'Failed to generate slides. Please try again.');
      console.error('Error generating slides:', err);
    } finally {
      setIsGenerating(false);
      setAgentStatus('');
    }
  };

  const downloadAsPPT = async () => {
    if (slides.length === 0) {
      setError('No slides to download');
      return;
    }

    setIsConverting(true);
    setError('');

    try {
      const response = await fetch('/api/convert-to-ppt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slides,
          title: topic || 'My Presentation',
          userId: userId || 'anonymous',
          style,
        }),
      });

      if (!response.ok) throw new Error('Failed to convert to PowerPoint');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${(topic || 'presentation').replace(/[^a-zA-Z0-9]/g, '_')}.pptx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Failed to download presentation. Please try again.');
      console.error('Error downloading presentation:', err);
    } finally {
      setIsConverting(false);
    }
  };

  const currentSlide = slides[selectedSlide];

  return (
    <div className="max-w-7xl mx-auto p-4 flex flex-col h-full">
      {/* Header */}
      <div className="text-center mb-4 flex-none">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">
          AI PowerPoint Creator
        </h1>
        <p className="text-gray-500 text-xs">
          4-Agent Pipeline: Research → Plan → Design Infographics → Export PPTX
        </p>
      </div>

      {/* Generation Form */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4 flex-none">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., AI in Healthcare, Future of Space Travel"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slides</label>
            <select value={slideCount} onChange={(e) => setSlideCount(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {[3, 5, 7, 10].map(c => <option key={c} value={c}>{c} slides</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Style</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="professional">Professional</option>
              <option value="creative">Creative</option>
              <option value="minimal">Minimal</option>
              <option value="academic">Academic</option>
            </select>
          </div>
        </div>

        {/* Model selector */}
        {models.length > 0 && (
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">AI Model</label>
            <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {models.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.family || m.id})</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={generateSlides} disabled={isGenerating || !topic.trim()}
            className="flex items-center justify-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
            {isGenerating ? <FiRefreshCw className="animate-spin mr-2" /> : <FiZap className="mr-2" />}
            {isGenerating ? 'Generating...' : 'Generate Infographic Slides'}
          </button>

          {slides.length > 0 && (
            <button onClick={downloadAsPPT} disabled={isConverting}
              className="flex items-center justify-center px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">
              {isConverting ? <FiRefreshCw className="animate-spin mr-2" /> : <FiDownload className="mr-2" />}
              {isConverting ? 'Creating PPT...' : 'Download PPTX'}
            </button>
          )}
        </div>

        {/* Agent status */}
        {agentStatus && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg flex items-center gap-2">
            <FiRefreshCw className="animate-spin flex-shrink-0" />
            <span className="text-sm font-medium">{agentStatus}</span>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
      </div>

      {/* Slides Display */}
      {slides.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-1 min-h-0">
          {/* Slide Thumbnails */}
          <div className="lg:col-span-1 flex flex-col h-full">
            <h3 className="text-xs font-semibold mb-2 flex items-center text-gray-700 flex-none">
              <FiSliders className="mr-2" />
              Slides ({slides.length})
            </h3>
            <div className="space-y-2 flex-1 overflow-y-auto pr-1">
              {slides.map((slide, index) => (
                <SlidePreview
                  key={index}
                  slide={slide}
                  index={index}
                  isSelected={selectedSlide === index}
                  onClick={() => setSelectedSlide(index)}
                />
              ))}
            </div>
          </div>

          {/* Main Slide Preview */}
          <div className="lg:col-span-4 flex flex-col h-full">
            <div className="flex items-center justify-between mb-2 flex-none">
              <h3 className="text-sm font-semibold text-gray-700">
                Slide {selectedSlide + 1} — <span className="text-blue-600">{currentSlide?.layout || currentSlide?.contentType}</span>
              </h3>
              <div className="flex gap-2">
                <button onClick={() => setSelectedSlide(Math.max(0, selectedSlide - 1))}
                  disabled={selectedSlide === 0}
                  className="p-1.5 rounded border hover:bg-gray-100 disabled:opacity-30">
                  <FiChevronLeft />
                </button>
                <button onClick={() => setSelectedSlide(Math.min(slides.length - 1, selectedSlide + 1))}
                  disabled={selectedSlide === slides.length - 1}
                  className="p-1.5 rounded border hover:bg-gray-100 disabled:opacity-30">
                  <FiChevronRight />
                </button>
              </div>
            </div>
            {currentSlide && (
              <div
                ref={mainIframeContainerRef}
                className="bg-white rounded-lg shadow-lg border-2 border-gray-200 overflow-hidden relative flex-1 bg-slate-100 flex items-center justify-center min-h-0"
              >
                <div style={{
                  width: '1280px',
                  height: '720px',
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'top left',
                  position: 'absolute',
                  top: 0,
                  left: 0
                }}>
                  <SlideRenderer slide={currentSlide} index={selectedSlide + 1} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}