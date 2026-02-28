export type LayoutType =
    | 'cover-hero'
    | 'executive-summary'
    | 'timeline'
    | 'comparison'
    | 'stat-cards'
    | 'scrollable-cards'
    | 'bullet-list';

export interface SlideData {
    id?: string;
    contentType?: 'bullets' | 'paragraphs' | 'comparison' | 'timeline';
    title?: string;
    content?: string[];
    stats?: { value: string; label: string }[];
    timelineSteps?: { title: string; description: string }[];
    comparisonLeft?: { title: string; points: string[] };
    comparisonRight?: { title: string; points: string[] };
    // The layout prop might be returned by an older backend or injected locally
    layout?: string;
}

/**
 * Determines the safest and most visually appropriate React component 
 * layout based on the raw semantic content provided by the AI.
 * This completely prevents overflow and layout blowouts if the AI 
 * hallucinates massive text blocks.
 */
export function selectSlideLayout(slide: SlideData, index: number): LayoutType {
    // 1. Force slide 0 to be the hero
    if (index === 0 || slide.layout === 'cover-hero') {
        return 'cover-hero';
    }

    // If a strict layout was already provided and we want to respect it (fallback)
    if (slide.layout && ['executive-summary', 'timeline', 'comparison', 'stat-cards'].includes(slide.layout)) {
        // We can still intercept bad layouts if we want
        if (slide.layout === 'executive-summary') {
            const combinedLength = (slide.content || []).join('').length;
            if (combinedLength > 600) return 'scrollable-cards';
        }
        return slide.layout as LayoutType;
    }

    // 2. Adaptive Logic based on AI Semantic Content Type
    const { content = [], contentType } = slide;
    const totalChars = content.join('').length;
    const avgLength = content.length > 0 ? totalChars / content.length : 0;

    if (contentType === 'timeline' && slide.timelineSteps?.length) {
        return 'timeline';
    }

    if (contentType === 'comparison' && slide.comparisonLeft && slide.comparisonRight) {
        return 'comparison';
    }

    if (contentType === 'bullets' || contentType === 'paragraphs') {
        // If there's a massive wall of text that would blow out normal slides, use scrollable cards
        if (totalChars > 600 || avgLength > 150 || content.length > 6) {
            return 'scrollable-cards';
        }

        // Otherwise it fits nicely into the standard executive summary
        return 'executive-summary';
    }

    // Default fallback
    return 'executive-summary';
}
