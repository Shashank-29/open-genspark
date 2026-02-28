import React from 'react';
import { SlideData } from '@/lib/layout-selector';

export default function ExecutiveSummarySlide({ slide }: { slide: SlideData }) {
    return (
        <div className="w-[1280px] h-[720px] bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col font-sans overflow-hidden">
            {/* Header */}
            <div className="px-16 py-10 bg-white/80 backdrop-blur-md border-b border-slate-200/50 flex-shrink-0 flex justify-between items-center shadow-sm">
                <div>
                    <p className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-2">{slide.contentType}</p>
                    <h1 className="text-4xl font-bold text-slate-900" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        {slide.title}
                    </h1>
                </div>
                {slide.stats && slide.stats.length > 0 && (
                    <div className="bg-blue-50 text-blue-700 font-semibold px-4 py-2 rounded-full border border-blue-200">
                        {slide.stats[0]?.value} {slide.stats[0]?.label}
                    </div>
                )}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-row p-10 gap-10 min-h-0">

                {/* Left Column: Text & Stats */}
                <div className="w-1/2 min-w-0 min-h-0 flex flex-col gap-6 pr-4 pb-4">
                    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-slate-100 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                                <i className="fas fa-file-alt"></i>
                            </span>
                            Executive Overview
                        </h2>
                        <p className="text-slate-600 text-lg leading-relaxed line-clamp-5">{slide.content?.[0]}</p>
                    </div>

                    {slide.stats && slide.stats.length > 1 && (
                        <div className="grid grid-cols-2 gap-6">
                            {slide.stats.slice(1).map((stat, idx) => (
                                <div key={idx} className="bg-gradient-to-b from-white to-slate-50 p-6 rounded-2xl shadow-lg border border-slate-200 border-t-8 border-t-blue-500 transition-transform duration-300 hover:scale-105">
                                    <div className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">{stat.value}</div>
                                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Column: Key Points / Actions */}
                <div className="w-1/2 min-w-0 min-h-0 flex flex-col gap-6 text-left pb-4">
                    {slide.content && slide.content.length > 1 && (
                        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-slate-100 flex-1 min-h-0 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                                <span className="w-10 h-10 rounded-xl bg-emerald-100/50 text-emerald-600 flex items-center justify-center border border-emerald-200">
                                    <i className="fas fa-check-circle text-lg"></i>
                                </span>
                                Key Takeaways
                            </h2>
                            <ul className="space-y-4">
                                {slide.content.slice(1).map((point, idx) => (
                                    <li key={idx} className="flex gap-4">
                                        <span className="text-blue-500 flex-shrink-0 mt-1"><i className="fas fa-arrow-right"></i></span>
                                        <span className="text-slate-700 text-lg line-clamp-2">{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

            </div>

            {/* Bottom Accent */}
            <div className="absolute bottom-0 left-0 w-full h-2 bg-blue-600" />
        </div>
    );
}
