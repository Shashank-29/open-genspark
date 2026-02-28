import React from 'react';
import { SlideData } from '@/lib/layout-selector';

/**
 * An adaptive layout explicitly designed to gracefully handle AI hallucinations
 * where the "content" array contains long paragraphs of text.
 * Instead of blowing out the Flexbox boundaries, it renders distinct cards
 * with strict line-clamp truncations to ensure PPTX fidelity.
 */
export default function ScrollableCardsSlide({ slide }: { slide: SlideData }) {
    // Defensive fallbacks in case AI data is weird
    const content = slide.content || (slide.title ? [slide.title] : ['No content generated']);
    const title = slide.title || 'Summary';

    return (
        <div className="w-[1280px] h-[720px] bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col pt-16 px-20 pb-16 font-sans relative overflow-hidden">

            {/* Dynamic Header */}
            <header className="flex flex-col mb-10 shrink-0 border-b border-slate-200/50 pb-6 bg-white/40 backdrop-blur-sm rounded-xl px-8 shadow-sm">
                <h1 className="text-5xl font-bold text-slate-900 leading-tight">
                    {title}
                </h1>
                {slide.contentType && (
                    <div className="mt-3 inline-flex">
                        <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
                            {slide.contentType} DETAILED VIEW
                        </span>
                    </div>
                )}
            </header>

            {/* Adaptive Grid / Flex Container for Cards */}
            <main className="flex-1 min-h-0 flex gap-8">
                {content.map((paragraph, idx) => (
                    <div
                        key={idx}
                        className="flex-1 flex flex-col min-w-0 bg-white/95 backdrop-blur-xl shadow-lg border border-slate-100 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 group"
                    >
                        {/* Card Header (Optional logic based on text splitting or just a numbered badge) */}
                        <div className="bg-slate-50/80 px-8 py-5 shrink-0 flex items-center border-b border-slate-200">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold mr-4 shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                                {idx + 1}
                            </div>
                            <h3 className="text-xl font-semibold text-slate-800 truncate">
                                Point {idx + 1}
                            </h3>
                        </div>

                        {/* Dense Card Body. Strict truncation prevents PPTX overflow. */}
                        <div className="p-6 flex-1 overflow-hidden">
                            <p className="text-slate-700 text-2xl leading-relaxed whitespace-pre-wrap line-clamp-[8]">
                                {paragraph}
                            </p>
                        </div>
                    </div>
                ))}
            </main>

            {/* Decorative Gradient Line at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        </div>
    );
}
