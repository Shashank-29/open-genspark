/**
 * Genspark-quality slide design system and condensed reference examples.
 * These are used as few-shot prompts for the Designer agent.
 */

// ─── Design System Constants ─────────────────────────────────────────────────
export const SLIDE_DESIGN_SYSTEM = `
## DESIGN SYSTEM (Mandatory)

### Canvas & Structure
- Every slide is a full HTML page: <!DOCTYPE html><html>...</html>
- Fixed dimensions: width=1280px, height=720px
- body: margin:0; padding:0; width:1280px; height:720px; overflow:hidden;
- Root container: .slide-container { width:1280px; height:720px; position:relative; background:#ffffff; display:flex; flex-direction:column; overflow:hidden; }

### CDN Libraries (include ALL of these in every <head>)
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
<link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
<!-- Include Chart.js ONLY when the slide has data charts: -->
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

### Color Palette
- Theme accent: #469CD6 (blue)
- Theme accent light: rgba(70, 156, 214, 0.1) or rgba(70, 156, 214, 0.05)
- Text primary: #0f172a (slate-900)
- Text secondary: #1e293b (slate-800)
- Text body: #64748b (slate-500)
- Text muted: #94a3b8 (slate-400)
- Border: #e2e8f0 (slate-200)
- Card background: #ffffff
- Light background: #f8fafc (slate-50)
- Success green: #059669
- Warning amber: #f59e0b
- Danger red: #ef4444
- Purple accent: #8b5cf6

### Typography
- Headings: font-family: 'Space Grotesk', sans-serif; font-weight: 700
- Body text: font-family: 'Inter', sans-serif; font-weight: 400
- Category labels: uppercase, letter-spacing: 0.05em, color: #469CD6, font-size: 0.875rem, font-weight: 600
- Main title: font-size: 2.25rem, color: #0f172a
- Card titles: font-size: 1.25rem, font-weight: 700, color: #1e293b

### Standard Header (use on every slide except cover)
.header-bar { padding: 40px 60px 20px; background: #fff; border-bottom: 1px solid rgba(70, 156, 214, 0.15); flex-shrink: 0; }
Contains: <p class="subtitle">CATEGORY LABEL</p><h1 class="title">Slide Title</h1>
Optionally: right-aligned badge, legend, or tag

### Card Component
- border: 1px solid #e2e8f0; border-radius: 12px; background: #fff;
- box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
- Optional: border-top: 4px solid #469CD6 (for accent)
- Padding: 24px
- Hover: translateY(-5px), stronger shadow, border-color: #469CD6

### Icon Circle Component
.icon-circle { width: 48px; height: 48px; border-radius: 50%; background: rgba(70,156,214,0.1); display: flex; justify-content: center; align-items: center; flex-shrink: 0; }
Use Font Awesome icons: fas fa-shield-halved, fa-network-wired, fa-atom, fa-lock, fa-key, fa-chart-line, fa-microchip, fa-satellite, fa-wave-square, fa-filter, fa-eye, fa-route, fa-layer-group, fa-project-diagram etc.

### Key Point Callout
.key-point { padding: 12px; background: rgba(70,156,214,0.05); border-left: 3px solid #469CD6; border-radius: 0 4px 4px 0; }

### Info/Summary Box
background: rgba(70,156,214,0.05); border: 1px solid rgba(70,156,214,0.2); border-radius: 8px; padding: 20px;
With <i class="fas fa-info-circle text-[#469CD6]"></i> icon

### Warning Box
background: #fff1f2; border-left: 4px solid #ef4444; border-radius: 0 8px 8px 0; padding: 16px 24px;

### Bottom Accent Bar
<div style="position:absolute; bottom:0; left:0; width:100%; height:8px; background:#469CD6;"></div>

### Advanced Visuals
1. Canvas 2D: Use for flow diagrams (bezier curves, arrows), scientific illustrations (particles, waves), connecting lines between elements. Position canvas absolutely behind HTML elements.
2. Chart.js: Use for line charts, bar charts, pie charts when showing data/statistics. Include <script src="https://cdn.jsdelivr.net/npm/chart.js"></script> in head.
3. CSS Decoratives: Use for abstract backgrounds - circles with rgba borders, floating dots, grid patterns using background-image linear-gradient.

### Tailwind Utility Classes (available via CDN)
Use freely: flex, grid, flex-shrink-0, items-center, justify-between, space-x-*, space-y-*, gap-*, p-*, m-*, rounded-*, text-sm/lg/xl/2xl, font-bold/semibold/medium, text-slate-*, bg-slate-*, border, shadow-*, w-1/2, w-1/3, etc.
`;

// ─── Condensed Reference Patterns ────────────────────────────────────────────
export const SLIDE_EXAMPLES = `
## REFERENCE SLIDE PATTERNS (study these carefully)
**CRITICAL CONSTRAINT**: The total height is fixed at 720px. Use \`overflow-y-auto\` on internal card bodies or columns if they contain a lot of text so they do not push the main layout out of bounds. Keep text concise.

### PATTERN 1: Cover/Hero Slide
Structure: Full-bleed content. Use a flex container or strict grid to separate text from graphics. Do not blindly position elements absolutely over text.
- Left/main column: \`flex flex-col justify-center max-w-3xl\`
- Large title (text-5xl or 6xl, Space Grotesk bold, break-words)
- Subtitle above title (uppercase, themed color, border-bottom)
- Abstract callout box below title with icon + bold label + description
- Bottom row of metadata items (icons + text)
- Decorative: CSS circles or graphics should be positioned to the RIGHT or in the background (z-index: -1).
- Bottom accent bar (8px solid themed color)

### PATTERN 2: Metric Cards + Chart
Structure: header-bar + two-column content (w-1/2 each)
Left column:
- Section title with icon
- 2x2 grid of metric-cards (border-top: 4px solid accent, icon-circle, stat-label, stat-desc)
- Optional: badges like <span class="urgent-badge">High Risk</span>
- Bottom stat card with large number + description
Right column:
- Section title with icon
- Chart.js canvas in a chart-container card
- Recommended actions list with arrow icons and bold keywords

### PATTERN 3: Flow Diagram
Structure: header-bar + full content area with canvas background
- <canvas> positioned absolutely (z-index:1) for drawing bezier curves and arrows
- HTML nodes positioned absolutely over canvas (z-index:10)
- Each node: icon-circle (64px, colored border matching type) + label + description
- Color coding by node type (blue=secure, gray=neutral, amber=warning, violet=special, red=danger)
- Canvas draws: bezierCurveTo() connections, dashed/solid lines, arrowheads, inline labels
- Warning box positioned in corner
- Timeline bar at bottom with markers

### PATTERN 4: Horizontal Timeline
Structure: header-bar with legend + timeline container
- Main horizontal line (4px, #e2e8f0) with progress overlay (4px, #469CD6)
- Phase zones: large watermark text (3rem, opacity 0.05) in background
- Milestone markers on the line (24px circles, colored borders)
- Below each marker: flex-1 content card with title + description. Add \`overflow-y-auto max-h-48\` to handle long descriptions.
- Active milestone: scaled up, themed border, stronger shadow
- Color progression along timeline (blue→amber→red for threat levels)
- Info pill at bottom center (rounded-full, light blue bg)

### PATTERN 5: Concept Cards (3-column)
Structure: header-bar with right-aligned badge + three-column flex
- MUST use \`flex flex-row gap-8 w-full px-10 h-full max-h-[500px]\` for the main container
- Each card (\`flex-1 flex flex-col h-full bg-white rounded-xl shadow-md border overflow-hidden\`): canvas-container (200px height, shrink-0, #f8fafc bg) + text-container (\`p-6 flex-1 overflow-y-auto\`) below
- Canvas drawings: scientific illustrations (particles, spheres, waves, arrows)
- Text: card-icon (32px rounded square, themed bg) + title + description + key-point callout
- Cards have hover effects (translateY, shadow change)

### PATTERN 6: Process Flow (5 steps)
Structure: header-bar with legend + horizontal step items
- MUST use \`flex flex-row justify-between items-start w-full px-10\` for the main container holding the steps
- 5 step-items in flex row, each strictly width-constrained (e.g. \`w-48 flex flex-col items-center text-center\`)
- Each step: icon-wrapper (80px circle) + step-number badge (24px, top-right) + title + desc (\`text-sm overflow-hidden\`)
- Canvas behind draws connections: sine waves for one type, dashed lines for another
- Different colored arrowheads per connection type
- Last step uses green accent (success)
- Summary box at bottom with info icon + explanation text

### PATTERN 7: Comparison Cards (VS)
Structure: header-bar + \`.content-area relative flex-1 min-h-0\` + two \`.protocol-card\` divs
- Center badge: \`<div class="vs-badge absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 rounded-full bg-slate-800 text-white font-bold p-4 shadow-lg border-4 border-white">VS</div>\`
- Cards MUST have \`flex-1 flex flex-col h-full overflow-hidden\` 
- \`.card-body\` MUST have \`flex-1 overflow-y-auto p-6\` containing multiple \`.metric-row\` items.

### PATTERN 8: Architecture Diagram + Sidebar
Structure: header-bar + \`.content-area flex flex-row h-full pl-6 pr-0 pb-6 min-h-0\`
- Layout Split: \`.diagram-container relative flex-[2] bg-slate-50 border border-slate-200 rounded-l-xl\` and \`.sidebar flex-1 flex flex-col p-6 bg-white overflow-y-auto\`
- \`.diagram-container\` holds \`<canvas>\` (absolutely styled to fill) and multiple \`.node-box.absolute\` elements.

### PATTERN 9: Split Details & Visualization
Structure: header-bar + \`.content-area flex flex-row gap-8 p-8 h-full min-h-0\`
- Left Col (\`.diagram-col w-1/2 relative bg-slate-50 rounded-xl overflow-hidden\`): contains large \`<canvas>\` for illustration and a floating \`.canvas-legend bg-white/80 backdrop-blur absolute bottom-6 left-6 p-4 rounded-lg\`
- Right Col (\`.details-col w-1/2 flex flex-col gap-6 overflow-y-auto pr-2\`): contains multiple \`.detail-card bg-white p-6 rounded-xl border border-slate-200 shadow-sm\` items.
- Cards contain: \`.card-header flex items-center gap-3 text-lg font-bold mb-4\`, lists (\`.requirement-list\`), info boxes (\`.bg-blue-50.p-4.rounded-lg\`).

### PATTERN 10: Strategic Roadmap / Dashboard
Structure: header-bar + \`.content-area flex flex-col h-[600px] bg-slate-50 p-6 min-h-0\`
- Top part runs horizontally: \`.timeline-container relative flex flex-row gap-6 mb-6 flex-[2] min-h-0\`
- Underneath horizontal timeline: \`.timeline-line absolute top-12 left-0 w-full h-1 bg-slate-300 -z-10\`
- Timeline cards: \`.phase-card flex-1 bg-white rounded-xl shadow-md border-t-4 border-[#469CD6] flex flex-col overflow-hidden\`
- Inside Timeline cards: \`.phase-header\` + \`.milestone-list flex-1 overflow-y-auto p-4\` + \`.tech-tags p-4 bg-slate-50 mt-auto\`
- Bottom part is dashboard: \`.dashboard-container flex flex-row gap-6 h-28 flex-shrink-0\`
- Dashboard contains: KPI boxes (\`.kpi-box flex-1 bg-white rounded-xl shadow flex flex-col justify-center items-center text-center px-4\`) and a strong Call-To-Action box (\`.cta-wrapper flex-[2] bg-slate-800 text-white rounded-xl p-6 flex flex-row items-center cursor-pointer hover:bg-slate-700\`).
`;

// ─── Available Layout Types ─────────────────────────────────────────────────
export const LAYOUT_TYPES = [
    'cover-hero',        // Full-bleed title with CSS decoratives
    'executive-summary', // Metric cards + chart + action items
    'flow-diagram',      // Canvas bezier flow with HTML nodes
    'timeline',          // Horizontal milestones with phase zones
    'concept-cards',     // 3-column cards with canvas illustrations
    'process-flow',      // Horizontal steps with canvas connections
    'comparison',        // Two-column compare/contrast cards
    'architecture-diagram', // Split diagram container and sidebar
    'split-details',     // Split info column and canvas diagram column
    'strategic-roadmap', // Horizontal timeline combined with KPI dashboard
] as const;

export type LayoutType = typeof LAYOUT_TYPES[number];
