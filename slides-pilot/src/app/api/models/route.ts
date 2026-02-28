import { NextRequest, NextResponse } from "next/server";

// Returns the list of available models from the Copilot Proxy
export async function GET() {
    const host = process.env.COPILOT_PROXY_HOST || "127.0.0.1";
    const port = process.env.COPILOT_PROXY_PORT || "8080";
    const fullUrl = process.env.COPILOT_PROXY_URL;
    const base = fullUrl ? fullUrl.replace(/\/v1\/chat\/completions$/, "") : `http://${host}:${port}`;

    try {
        const res = await fetch(`${base}/v1/models`);
        if (!res.ok) {
            throw new Error(`Proxy returned ${res.status}`);
        }
        const data = await res.json();
        // data.data is the array of model objects from the proxy
        const models = (data.data || []).map((m: any) => ({
            id: m.id,
            name: m.name || m.id,
            family: m.family || '',
            maxInputTokens: m.maxInputTokens || 0,
        }));
        return NextResponse.json({ models });
    } catch (error: any) {
        console.error("Failed to fetch models:", error);
        return NextResponse.json({ models: [], error: error.message }, { status: 500 });
    }
}
