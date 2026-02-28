import { NextRequest, NextResponse } from "next/server";

// Helper to build the proxy base URL
function getProxyBase() {
    const host = process.env.COPILOT_PROXY_HOST || "127.0.0.1";
    const port = process.env.COPILOT_PROXY_PORT || "8080";
    // If full URL is set, strip the /v1/chat/completions suffix to get the base
    const fullUrl = process.env.COPILOT_PROXY_URL;
    if (fullUrl) {
        return fullUrl.replace(/\/v1\/chat\/completions$/, "");
    }
    return `http://${host}:${port}`;
}

// GET: handles /health and /v1/models checks
export async function GET(req: NextRequest) {
    const { searchParams } = req.nextUrl;
    const endpoint = searchParams.get("endpoint"); // "health" | "models"

    const base = getProxyBase();
    const url = endpoint === "models" ? `${base}/v1/models` : `${base}/health`;

    try {
        const res = await fetch(url);
        const data = await res.json();
        return NextResponse.json({ url, data, ok: res.ok });
    } catch (error: any) {
        return NextResponse.json({ url, error: error.message, ok: false }, { status: 500 });
    }
}

// POST: handles /v1/chat/completions and /v1/messages
export async function POST(req: NextRequest) {
    try {
        const { prompt, model, endpoint } = await req.json();
        const base = getProxyBase();

        let url: string;
        let body: object;

        if (endpoint === "messages") {
            // Anthropic-format endpoint
            url = `${base}/v1/messages`;
            body = {
                model,
                max_tokens: 1000,
                messages: [{ role: "user", content: prompt }],
                stream: false,
            };
        } else {
            // OpenAI-format endpoint (default)
            url = `${base}/v1/chat/completions`;
            body = {
                model,
                messages: [{ role: "user", content: prompt }],
                temperature: 0.7,
                max_tokens: 1000,
                stream: false,
            };
        }

        console.log(`Testing proxy at: ${url}`);

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(process.env.GITHUB_TOKEN && {
                    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                }),
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Proxy returned ${response.status}: ${text}`);
        }

        const data = await response.json();

        // Parse the reply from both response shapes
        let reply: string;
        if (endpoint === "messages") {
            reply = data?.content?.[0]?.text || JSON.stringify(data);
        } else {
            reply = data?.choices?.[0]?.message?.content || JSON.stringify(data);
        }

        return NextResponse.json({ reply, url });
    } catch (error: any) {
        console.error("Test Proxy Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
