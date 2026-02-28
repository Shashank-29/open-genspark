import React from 'react';
import { SlideData } from '@/lib/layout-selector';

export default function TimelineSlide({ slide }: { slide: SlideData }) {
    const steps = slide.timelineSteps || [];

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
            <div className="flex-1 p-16 flex flex-col items-center justify-center relative min-h-0">

                {/* Horizontal Timeline Bar */}
                <div className="absolute top-1/2 left-20 right-20 h-2 -translate-y-1/2 bg-slate-200 z-0 rounded-full" />
                <div className="absolute top-1/2 left-20 right-1/2 h-2 -translate-y-1/2 bg-blue-500 z-0 rounded-full" />

                <div className="flex flex-row justify-between w-full h-full gap-4">
                    {steps.map((step, idx) => (
                        <div key={idx} className="flex flex-col items-center flex-1 min-w-0 max-w-xs relative group">

                            {/* Top Text */}
                            <div className={`mb-auto h-40 ${idx % 2 === 0 ? '' : 'invisible'}`}>
                                <div className="bg-white/95 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-slate-100 border-t-[8px] border-t-blue-500 w-full text-center transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group-hover:scale-105 group-hover:border-t-indigo-500">
                                    <h3 className="font-bold text-slate-800 mb-2">{step.title}</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed overflow-hidden text-ellipsis line-clamp-3">{step.description}</p>
                                </div>
                            </div>

                            {/* Marker */}
                            <div className="w-8 h-8 bg-blue-500 rounded-full border-4 border-white shadow-md my-4 flex-shrink-0 group-hover:scale-125 transition-transform relative z-10" />

                            {/* Bottom Text */}
                            <div className={`mt-auto h-40 ${idx % 2 !== 0 ? '' : 'invisible'}`}>
                                <div className="bg-white/95 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-slate-100 border-t-[8px] border-t-blue-500 w-full text-center transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group-hover:scale-105 group-hover:border-t-indigo-500">
                                    <h3 className="font-bold text-slate-800 mb-2">{step.title}</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed overflow-hidden text-ellipsis line-clamp-3">{step.description}</p>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full h-2 bg-blue-600" />
        </div>
    );
}
