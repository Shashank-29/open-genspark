import React from 'react';
import { SlideData, selectSlideLayout } from '@/lib/layout-selector';
import CoverHeroSlide from './CoverHeroSlide';
import ExecutiveSummarySlide from './ExecutiveSummarySlide';
import TimelineSlide from './TimelineSlide';
import ComparisonSlide from './ComparisonSlide';
import ScrollableCardsSlide from './ScrollableCardsSlide';

// Ensure backward compatibility with the old 'Slide' type or just accept SlideData
export default function SlideRenderer({ slide, index = 1 }: { slide: SlideData, index?: number }) {
    // Determine the optimal layout dynamically to prevent AI text blowouts
    const layout = selectSlideLayout(slide, index);

    // Map the resolved layout to our strictly typed React components
    switch (layout) {
        case 'cover-hero':
            return <CoverHeroSlide slide={slide} />;
        case 'timeline':
            return <TimelineSlide slide={slide} />;
        case 'comparison':
            return <ComparisonSlide slide={slide} />;
        case 'scrollable-cards':
            return <ScrollableCardsSlide slide={slide} />;
        case 'executive-summary':
        case 'stat-cards':
        case 'bullet-list':
        default:
            // Fallback for everything else to the robust split-column layout
            return <ExecutiveSummarySlide slide={slide} />;
    }
}
