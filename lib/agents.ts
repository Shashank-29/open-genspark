import { SLIDE_DESIGN_SYSTEM, SLIDE_EXAMPLES } from './slide-examples';

export interface Message {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface AgentResponse {
    content: string;
}

// Ensure the endpoint points to the Copilot Proxy (or standard GitHub Models endpoint)
const COPILOT_PROXY_HOST = process.env.COPILOT_PROXY_HOST || '127.0.0.1';
const COPILOT_PROXY_PORT = process.env.COPILOT_PROXY_PORT || '8080';
const COPILOT_PROXY_URL = process.env.COPILOT_PROXY_URL || `http://${COPILOT_PROXY_HOST}:${COPILOT_PROXY_PORT}/v1/chat/completions`;

/**
 * Base function to call a model.
 */
async function callModel(model: string, messages: Message[], maxTokens: number = 4000): Promise<string> {
    const response = await fetch(COPILOT_PROXY_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(process.env.GITHUB_TOKEN && {
                Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            }),
        },
        body: JSON.stringify({
            model,
            messages,
            temperature: 0.7,
            max_tokens: maxTokens,
            stream: false,
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        try {
            const errJson = JSON.parse(errorText);
            if (errJson.error && errJson.error.message) {
                throw new Error(errJson.error.message);
            }
        } catch (e) {
            // Ignore parse errors and fallback
        }
        throw new Error(`Model error [${response.status}]: ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

// ──────────────────────────────────────────────────────────────────────────────
// AGENT 1: The Researcher
// ──────────────────────────────────────────────────────────────────────────────
export async function runResearcherAgent(topic: string, model?: string): Promise<string> {
    const messages: Message[] = [
        {
            role: 'system',
            content: `You are an expert Research Analyst. Your job is to gather deep, factual, and compelling information about the given topic.
Return your research as a structured Markdown document covering:
1. Core Definition & Background
2. The Main Problem / Need
3. Key Solutions / Mechanisms (explain how things work step-by-step)
4. Market or Impact Statistics (include SPECIFIC NUMBERS, percentages, dollar amounts, dates)
5. Key Players / Companies / People
6. Timeline of major milestones (past and future projections)
7. Comparison points (before vs after, old vs new, competitors)
8. Future Outlook & Trends
9. Interesting Facts / Quotes from experts

IMPORTANT: Include as many specific statistics, numbers, data points, and chronological facts as possible. These will be used to create infographic slides with charts, timelines, and stat cards.`,
        },
        {
            role: 'user',
            content: `Please research this topic for a presentation: "${topic}"`,
        },
    ];
    return callModel(model || 'gpt-4o', messages);
}

// ──────────────────────────────────────────────────────────────────────────────
// AGENT 2: The Planner
// ──────────────────────────────────────────────────────────────────────────────
export async function runPlannerAgent(researchData: string, slideCount: number, model?: string): Promise<string> {
    const messages: Message[] = [
        {
            role: 'system',
            content: `You are an expert Presentation Architect designing presentations.

Your job: take raw research and create a ${slideCount}-slide outline with CONTENT TYPE assignments.

For each slide, output:
- **Slide Number**
- **Category Label** (short uppercase label like "CORE CONCEPTS", "STRATEGIC ROADMAP")
- **Title** (concise, max 60 chars)
- **ContentType** (pick ONE from: bullets, paragraphs, comparison, timeline)
- **Content Details** (Provide precise facts, specific numbers, names, descriptions — this data will be rendered directly into UI components)

## STRICT LENGTH RULES (MANDATORY FOR PPTX EXPORT):
- NO OVERFLOW: All text must fit on a fixed 1280x720 canvas without scrolling.
- Bullets: Max 5 bullets per slide. Each bullet MUST NOT exceed 120 characters.
- Paragraphs/Cards: Max 200 characters per content block.
- Timelines: Max 5 milestones per slide.
- Comparisons: Max 5 points per side.
- If the content exceeds these limits, you MUST split it into multiple slides.

## VISUAL RHYTHM & LAYOUT ORCHESTRATION (MANDATORY)
To prevent presentations from looking monotonous, you MUST orchestrate the layouts:
1. NO two adjacent slides can use the same \`ContentType\`.
2. Slide 1 MUST be "cover-hero".
3. \`timeline\` can be used MAX ONCE per deck (for historical flow or future steps).
4. \`comparison\` can be used MAX ONCE per deck (for VS scenarios, pros/cons, old/new).
5. For the remaining slides, you MUST alternate rhythmically between \`bullets\` (which renders as a sidebar layout) and \`paragraphs\` (which renders as a dense grid).
6. A perfectly rhythmic 5-slide flow might be: cover-hero → paragraphs → comparison → bullets → timeline.`,
        },
        {
            role: 'user',
            content: `Here is the research data:\n\n${researchData}\n\nPlease create a ${slideCount}-slide outline with content type assignments and detailed content.`,
        },
    ];
    return callModel(model || 'gpt-4o', messages);
}

// ──────────────────────────────────────────────────────────────────────────────
// AGENT 3: The Formatter (for Semantic JSON data)
// ──────────────────────────────────────────────────────────────────────────────
export async function runFormatterAgent(outline: string, slideCount: number, model?: string): Promise<string> {
    const messages: Message[] = [
        {
            role: 'system',
            content: `You are an expert Presentation Formatter. Your job is to convert a presentation outline into a STRICT JSON schema representing raw semantic content.

## STRICT LENGTH LIMITS (CRITICAL FOR PPTX EXPORT):
1. Slides have a fixed 1280x720 size. No scrolling is allowed. If you output too much text, it will be permanently cut off.
2. If "bullets": The 'content' array must have max 5 items. Each item max 120 characters.
3. If "paragraphs": The 'content' array must have max 3 items. Each item max 200 characters.
4. If "timeline": Max 5 steps.
5. If "comparison": Max 5 points per side.
6. Title Strings: Max 60 characters.

## STRICT LAYOUT ORCHESTRATION VERIFICATION
The outline provided to you has been carefully orchestrated for Visual Rhythm (e.g. alternating layouts, no adjacent repetition).
You MUST preserve the specific \`ContentType\` designated in the outline. If the outline says "ContentType: comparison", you MUST output the "comparison" schema.
Do not hallucinate huge walls of text. Be highly concise and punchy.

## OUTPUT FORMAT
Generate a JSON object with this exact schema:
{
  "slides": [
    {
      "id": "slide-1",
      "contentType": "bullets" | "paragraphs" | "comparison" | "timeline",
      "title": "Slide Title",
      "content": ["Array of text strings", "Paragraphs, or short bullet points"],
      "stats": [ { "value": "99%", "label": "Accuracy" } ], // Optional, extra numeric highlights
      // Used ONLY if contentType is "timeline"
      "timelineSteps": [ { "title": "Phase 1", "description": "Details" } ], 
      // Used ONLY if contentType is "comparison"
      "comparisonLeft": { "title": "Old Way", "points": ["Slow", "Manual"] }, 
      "comparisonRight": { "title": "New Way", "points": ["Fast", "Auto"] } 
    }
  ]
}

## RULES
1. Output ONLY the JSON object. No markdown fences, no explanations.
2. Ensure exactly ${slideCount} slides are returned.
3. Determine the 'contentType' based on the outline structure (e.g. if it has a comparison, use 'comparison').
4. The 'content' array should hold the main text points for that slide.`,
        },
        {
            role: 'user',
            content: `Here is the presentation outline:\n\n${outline}\n\nFormat this into the exact JSON array requested.`,
        },
    ];
    return callModel(model || 'gpt-4o-mini', messages, 8000);
}
