import React from 'react';
import { SlideData } from '@/lib/layout-selector';

export default function ComparisonSlide({ slide }: { slide: SlideData }) {
    const left = slide.comparisonLeft || { title: 'Option A', points: [] };
    const right = slide.comparisonRight || { title: 'Option B', points: [] };

    return (
        <div className="w-[1280px] h-[720px] bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col font-sans overflow-hidden">
            {/* Header */}
            <div className="px-16 py-10 bg-white/80 backdrop-blur-md border-b border-slate-200/50 flex-shrink-0 shadow-sm">
                <p className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-2">{slide.contentType}</p>
                <h1 className="text-4xl font-bold text-slate-900" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {slide.title}
                </h1>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-10 flex flex-row gap-10 min-h-0 relative">

                {/* VS Badge */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-slate-900 rounded-full text-white font-bold text-xl flex items-center justify-center shadow-xl border-4 border-white z-10">
                    VS
                </div>

                {/* Left Card */}
                <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-100 overflow-hidden border-t-[12px] border-t-slate-400 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
                    <div className="p-8 bg-slate-50 border-b border-slate-200 text-center">
                        <h2 className="text-3xl font-bold text-slate-800">{left.title}</h2>
                    </div>
                    <div className="flex-1 p-10">
                        <ul className="space-y-6">
                            {left.points?.map((point: string, idx: number) => (
                                <li key={idx} className="flex gap-4">
                                    <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0">
                                        <i className="fas fa-cube"></i>
                                    </span>
                                    <span className="text-lg text-slate-700 leading-relaxed pt-1 line-clamp-3">{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Card */}
                <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-blue-100 overflow-hidden border-t-[12px] border-t-blue-500 relative transition-all duration-300 hover:shadow-[0_35px_60px_-15px_rgba(59,130,246,0.3)] hover:-translate-y-2">

                    <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-4 py-1 rounded-bl-lg uppercase tracking-wide">
                        Recommended
                    </div>

                    <div className="p-8 bg-blue-50 border-b border-blue-100 text-center">
                        <h2 className="text-3xl font-bold text-blue-900">{right.title}</h2>
                    </div>
                    <div className="flex-1 p-10">
                        <ul className="space-y-6">
                            {right.points?.map((point: string, idx: number) => (
                                <li key={idx} className="flex gap-4">
                                    <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                                        <i className="fas fa-check"></i>
                                    </span>
                                    <span className="text-lg text-slate-700 leading-relaxed pt-1 line-clamp-3">{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Accent */}
            <div className="absolute bottom-0 left-0 w-full h-2 bg-slate-200" />
        </div>
    );
}
