import React from 'react';
import { SlideData } from '@/lib/layout-selector';

interface SlideProps {
    slide: SlideData;
}

export default function CoverHeroSlide({ slide }: SlideProps) {
    return (
        <div className="w-[1280px] h-[720px] bg-slate-900 text-white flex overflow-hidden relative font-sans group">
            {/* Beautiful Unsplash Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center opacity-40 transition-transform duration-1000 group-hover:scale-105"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1280&h=720')" }}
            />
            {/* Deep Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-blue-900/80" />

            {/* Background Decoratives */}
            <div className="absolute top-0 right-0 w-3/4 h-full z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] rounded-full border border-blue-500/10" />
                <div className="absolute top-[10%] right-[10%] w-[600px] h-[600px] rounded-full border border-purple-500/10" />
                <div className="absolute top-[30%] right-[30%] w-[400px] h-[400px] rounded-full bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-3xl animate-pulse" />
            </div>

            <div className="flex-1 flex flex-col justify-center max-w-4xl p-24 z-10 relative">
                {slide.contentType && (
                    <div className="mb-8 border-b-2 border-blue-500 pb-2 inline-block self-start">
                        <span className="text-blue-400 font-bold tracking-widest uppercase text-sm">
                            {slide.contentType}
                        </span>
                    </div>
                )}

                {slide.title && (
                    <h1 className="text-7xl font-bold mb-8 leading-tight text-white drop-shadow-2xl" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        {slide.title}
                    </h1>
                )}

                {slide.content && slide.content.length > 0 && (
                    <div className="bg-white/10 border border-white/20 p-8 rounded-2xl backdrop-blur-xl max-w-2xl mb-12 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] transition-transform duration-500 hover:-translate-y-2">
                        <p className="text-xl text-slate-300 leading-relaxed">
                            {slide.content[0]}
                        </p>
                    </div>
                )}

                {slide.content && slide.content.length > 1 && (
                    <div className="flex flex-wrap gap-6 mt-auto border-t border-white/10 pt-8">
                        {slide.content.slice(1).map((point, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                                    <span className="text-blue-400 text-sm font-bold">{idx + 1}</span>
                                </div>
                                <span className="text-slate-300 font-medium">{point}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom Accent */}
            <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600" />
        </div>
    );
}
