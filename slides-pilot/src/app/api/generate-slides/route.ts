import { NextRequest, NextResponse } from "next/server";
import {
  runResearcherAgent,
  runPlannerAgent,
  runFormatterAgent,
} from "@/lib/agents";

export async function POST(req: NextRequest) {
  try {
    const {
      topic,
      content,
      style = "professional",
      slideCount = 5,
      model,
    } = await req.json();

    const presentationTopic = topic || content;

    if (!presentationTopic) {
      return NextResponse.json(
        { error: "Topic or content is required." },
        { status: 400 }
      );
    }

    console.log(
      `[generate-slides] Starting 4-agent pipeline for: "${presentationTopic}" (model: ${model || "defaults"}, style: ${style})`
    );

    // ── AGENT 1: Research ──────────────────────────
    console.log("[generate-slides] Agent 1/4: Researcher...");
    const researchData = await runResearcherAgent(presentationTopic, model);
    console.log(
      `[generate-slides] Research complete (${researchData.length} chars)`
    );

    // ── AGENT 2: Plan with layouts ────────────────
    console.log("[generate-slides] Agent 2/4: Planner...");
    const outline = await runPlannerAgent(researchData, slideCount, model);
    console.log(`[generate-slides] Outline complete (${outline.length} chars)`);

    // ── AGENT 3: Format for PPTX ──────────────────
    console.log("[generate-slides] Agent 3/3: Formatter (Structured JSON)...");
    const formatterOutput = await runFormatterAgent(outline, slideCount, model);
    console.log(
      `[generate-slides] Formatter complete (${formatterOutput.length} chars)`
    );

    let pptxData: any;
    try {
      const cleaned = formatterOutput
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      pptxData = JSON.parse(cleaned);
      if (!pptxData.slides || !Array.isArray(pptxData.slides)) {
        throw new Error("Invalid format from formatter");
      }
    } catch {
      console.warn(
        "[generate-slides] Formatter JSON parse failed, returning error"
      );
      return NextResponse.json(
        {
          error: "Failed to parse structured JSON from AI.",
          rawOutput: formatterOutput,
        },
        { status: 500 }
      );
    }

    // Ensure safe default values on all slides
    const finalSlides = pptxData.slides.map((slide: Record<string, any>, i: number) => ({
      id: slide.id || `slide-${i + 1}`,
      title: slide.title || `Slide ${i + 1}`,
      contentType: slide.contentType || "bullets",
      content: Array.isArray(slide.content) ? slide.content : [slide.content || ""],
      stats: slide.stats,
      timelineSteps: slide.timelineSteps,
      comparisonLeft: slide.comparisonLeft,
      comparisonRight: slide.comparisonRight,
    }));

    console.log(
      `[generate-slides] Pipeline complete! ${finalSlides.length} slides generated.`
    );

    return NextResponse.json({
      slides: finalSlides,
      hasSlides: true,
    });
  } catch (error) {
    console.error("[generate-slides] Pipeline error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate slides.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}