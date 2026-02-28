import { NextRequest, NextResponse } from 'next/server';
import PptxGenJS from 'pptxgenjs';
import { SlideData, selectSlideLayout, LayoutType } from '@/lib/layout-selector';

export async function POST(req: NextRequest) {
  try {
    const { slides, title, userId, style = 'professional' } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in.' },
        { status: 401 }
      );
    }

    const pptx = new PptxGenJS();
    pptx.author = 'AI Presentation Generator';
    pptx.company = 'Powered by Multi-Agent Pipeline';
    pptx.title = title || 'AI Generated Presentation';

    slides.forEach((slide: SlideData, index: number) => {
      const pptxSlide = pptx.addSlide();

      // Use the exact same layout logic as the React frontend
      const layout: LayoutType = selectSlideLayout(slide, index);

      // Default background
      pptxSlide.background = { fill: 'F8FAFC' }; // bg-slate-50

      switch (layout) {
        case 'cover-hero':
          // Dark background for hero
          pptxSlide.background = { fill: '0F172A' }; // bg-slate-900

          if (slide.contentType) {
            pptxSlide.addText(slide.contentType.toUpperCase(), {
              x: 1, y: 1.5, w: 8, h: 0.5,
              color: '60A5FA', bold: true, fontFace: 'Calibri'
            });
          }

          pptxSlide.addText(slide.title || 'Untitled', {
            x: 1, y: 2, w: 8, h: 2,
            fontSize: 48, bold: true, color: 'FFFFFF',
            fontFace: 'Calibri'
          });

          if (slide.content && slide.content.length > 0) {
            pptxSlide.addShape('rect', {
              x: 1, y: 4, w: 6, h: 1.5, fill: { color: '1E293B' }, rectRadius: 0.1
            });
            pptxSlide.addText(slide.content[0], {
              x: 1.2, y: 4.2, w: 5.6, h: 1.1,
              fontSize: 18, color: 'CBD5E1', fontFace: 'Calibri',
            });
          }

          if (slide.content && slide.content.length > 1) {
            slide.content.slice(1, 4).forEach((pt, i) => {
              pptxSlide.addText(`• ${pt}`, {
                x: 1, y: 5.8 + (i * 0.4), w: 8, h: 0.3, color: 'CBD5E1', fontSize: 14
              });
            });
          }
          break;

        case 'executive-summary':
          pptxSlide.addShape('rect', { x: 0, y: 0, w: '100%', h: 1.2, fill: { color: 'FFFFFF' } });
          if (slide.contentType) {
            pptxSlide.addText(slide.contentType.toUpperCase(), { x: 0.5, y: 0.2, w: 9, h: 0.3, color: '2563EB', bold: true, fontSize: 10 });
          }
          pptxSlide.addText(slide.title || 'Overview', { x: 0.5, y: 0.5, w: 9, h: 0.5, fontSize: 32, bold: true, color: '0F172A' });

          // Left card
          pptxSlide.addShape('rect', { x: 0.5, y: 1.5, w: 4.3, h: 3.5, fill: { color: 'FFFFFF' }, shadow: { type: 'outer', blur: 3, opacity: 0.1, color: '000000', offset: 2 } });
          pptxSlide.addText('Executive Overview', { x: 0.8, y: 1.7, w: 4, h: 0.4, bold: true, color: '1E293B', fontSize: 16 });
          if (slide.content && slide.content.length > 0) {
            pptxSlide.addText(slide.content[0], { x: 0.8, y: 2.2, w: 3.8, h: 2.5, color: '475569', fontSize: 14, valign: 'top' });
          }

          // Statistics blocks (if any)
          if (slide.stats && slide.stats.length > 1) {
            slide.stats.slice(1, 3).forEach((st, i) => {
              pptxSlide.addShape('rect', { x: 0.5 + (i * 2.2), y: 5.2, w: 2.1, h: 1, fill: { color: 'FFFFFF' }, line: { color: '3B82F6', width: 2 } });
              pptxSlide.addText(st.value, { x: 0.6 + (i * 2.2), y: 5.4, w: 1.9, h: 0.4, bold: true, fontSize: 24, color: '0F172A' });
              pptxSlide.addText(st.label, { x: 0.6 + (i * 2.2), y: 5.8, w: 1.9, h: 0.3, fontSize: 10, color: '64748B' });
            });
          }

          // Right card details
          if (slide.content && slide.content.length > 1) {
            pptxSlide.addShape('rect', { x: 5, y: 1.5, w: 4.3, h: 4.7, fill: { color: 'FFFFFF' }, shadow: { type: 'outer', blur: 3, opacity: 0.1, color: '000000', offset: 2 } });
            pptxSlide.addText('Key Takeaways', { x: 5.3, y: 1.7, w: 4, h: 0.4, bold: true, color: '1E293B', fontSize: 16 });
            slide.content.slice(1, 6).forEach((pt, i) => {
              pptxSlide.addText(`→ ${pt}`, { x: 5.3, y: 2.3 + (i * 0.6), w: 3.8, h: 0.5, color: '334155', fontSize: 14, valign: 'top' });
            });
          }
          break;

        case 'timeline':
          pptxSlide.addShape('rect', { x: 0, y: 0, w: '100%', h: 1.2, fill: { color: 'FFFFFF' } });
          pptxSlide.addText(slide.title || 'Timeline', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontSize: 32, bold: true, color: '0F172A' });

          pptxSlide.addShape('rect', { x: 0.5, y: 3.5, w: 9, h: 0.1, fill: { color: 'E2E8F0' } }); // horizontal line

          if (slide.timelineSteps) {
            const count = Math.min(slide.timelineSteps.length, 4);
            const spacing = 9 / count;
            slide.timelineSteps.slice(0, 4).forEach((st, i) => {
              const shiftX = 0.5 + (i * spacing);
              // Dot
              pptxSlide.addShape('ellipse', { x: shiftX + (spacing / 2) - 0.2, y: 3.35, w: 0.4, h: 0.4, fill: { color: '3B82F6' } });

              // Text box (alternate top/bottom)
              const yPos = i % 2 === 0 ? 1.5 : 4;
              pptxSlide.addShape('rect', { x: shiftX + 0.1, y: yPos, w: spacing - 0.2, h: 1.5, fill: { color: 'FFFFFF' }, line: { color: '3B82F6', width: 2 } });
              pptxSlide.addText(st.title, { x: shiftX + 0.2, y: yPos + 0.1, w: spacing - 0.4, h: 0.3, bold: true, fontSize: 14, color: '0F172A', align: 'center' });
              pptxSlide.addText(st.description, { x: shiftX + 0.2, y: yPos + 0.4, w: spacing - 0.4, h: 1, fontSize: 11, color: '475569', align: 'center', valign: 'top' });
            });
          }
          break;

        case 'comparison':
          pptxSlide.addShape('rect', { x: 0, y: 0, w: '100%', h: 1.2, fill: { color: 'FFFFFF' } });
          pptxSlide.addText(slide.title || 'Comparison', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontSize: 32, bold: true, color: '0F172A' });

          // Left card
          pptxSlide.addShape('rect', { x: 0.5, y: 1.5, w: 4.2, h: 4.5, fill: { color: 'FFFFFF' }, line: { color: '94A3B8', width: 4 } });
          // Note for text fills requiring background colors they are not standard, removing fill from texts to prevent types mismatch
          pptxSlide.addText(slide.comparisonLeft?.title || 'Option A', { x: 0.5, y: 1.5, w: 4.2, h: 0.8, bold: true, fontSize: 24, align: 'center', color: '1E293B' });
          slide.comparisonLeft?.points?.slice(0, 5).forEach((pt, i) => {
            pptxSlide.addText(`• ${pt}`, { x: 0.8, y: 2.5 + (i * 0.5), w: 3.6, h: 0.4, color: '334155', fontSize: 14 });
          });

          // Right card
          pptxSlide.addShape('rect', { x: 5.3, y: 1.5, w: 4.2, h: 4.5, fill: { color: 'FFFFFF' }, line: { color: '3B82F6', width: 4 } });
          pptxSlide.addText(slide.comparisonRight?.title || 'Option B', { x: 5.3, y: 1.5, w: 4.2, h: 0.8, bold: true, fontSize: 24, align: 'center', color: '1E3A8A' });
          slide.comparisonRight?.points?.slice(0, 5).forEach((pt, i) => {
            pptxSlide.addText(`✓ ${pt}`, { x: 5.6, y: 2.5 + (i * 0.5), w: 3.6, h: 0.4, color: '334155', fontSize: 14 });
          });
          break;

        case 'dense-cards':
        default:
          pptxSlide.addShape('rect', { x: 0, y: 0, w: '100%', h: 1.2, fill: { color: 'FFFFFF' } });
          pptxSlide.addText(slide.title || 'Summary', { x: 0.5, y: 0.3, w: 9, h: 0.6, fontSize: 32, bold: true, color: '0F172A' });

          if (slide.content && slide.content.length > 0) {
            const maxCards = Math.min(slide.content.length, 3);
            const cardWidth = 9 / maxCards;
            slide.content.slice(0, 3).forEach((pg, i) => {
              pptxSlide.addShape('rect', { x: 0.5 + (i * cardWidth), y: 1.5, w: cardWidth - 0.2, h: 4.5, fill: { color: 'FFFFFF' }, shadow: { type: 'outer', blur: 3, opacity: 0.1, color: '000000', offset: 2 } });
              pptxSlide.addShape('ellipse', { x: 0.7 + (i * cardWidth), y: 1.7, w: 0.3, h: 0.3, fill: { color: '2563EB' } });
              pptxSlide.addText(`${i + 1}`, { x: 0.7 + (i * cardWidth), y: 1.7, w: 0.3, h: 0.3, color: 'FFFFFF', bold: true, align: 'center' });
              pptxSlide.addText(pg, { x: 0.7 + (i * cardWidth), y: 2.2, w: cardWidth - 0.6, h: 3.5, color: '334155', fontSize: 12, valign: 'top' });
            });
          }
          break;
      }

      // Base slide numbers
      if (layout !== 'cover-hero') {
        pptxSlide.addText(`${index + 1}`, { x: 9.3, y: 6.8, w: 0.5, h: 0.4, fontSize: 10, color: '94A3B8', align: 'center' });
      }
    });

    const pptxBuffer = await pptx.write({ outputType: 'arraybuffer' }) as ArrayBuffer;

    return new NextResponse(pptxBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="${(title || 'presentation').replace(/[^a-zA-Z0-9]/g, '_')}.pptx"`,
      },
    });
  } catch (error) {
    console.error('Error converting to PowerPoint:', error);
    return NextResponse.json(
      { error: 'Failed to convert to PowerPoint' },
      { status: 500 }
    );
  }
}