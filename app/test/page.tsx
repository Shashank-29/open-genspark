"use client";

import { useState } from "react";

type ResultState = {
    ok: boolean;
    data: any;
    url?: string;
    error?: string;
} | null;

export default function TestProxy() {
    const [prompt, setPrompt] = useState("Say hello in one sentence.");
    const [model, setModel] = useState("claude-3.5-sonnet");
    const [endpoint, setEndpoint] = useState<"chat" | "messages">("chat");
    const [result, setResult] = useState<ResultState>(null);
    const [loading, setLoading] = useState(false);

    const testGet = async (target: "health" | "models") => {
        setLoading(true);
        setResult(null);
        try {
            const res = await fetch(`/api/test-proxy?endpoint=${target}`);
            const data = await res.json();
            setResult({ ok: res.ok, data });
        } catch (e: any) {
            setResult({ ok: false, data: null, error: e.message });
        } finally {
            setLoading(false);
        }
    };

    const testPost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) return;
        setLoading(true);
        setResult(null);
        try {
            const res = await fetch("/api/test-proxy", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt, model, endpoint }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed");
            setResult({ ok: true, data: data.reply, url: data.url });
        } catch (e: any) {
            setResult({ ok: false, data: null, error: e.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <div className="max-w-2xl mx-auto space-y-6">

                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">🔌 Copilot Proxy Tester</h1>
                    <p className="text-slate-500 mt-1">Test all proxy endpoints from <code className="bg-slate-200 px-1 rounded">http://127.0.0.1:8080</code></p>
                </div>

                {/* Quick Tests: GET endpoints */}
                <div className="bg-white rounded-xl p-6 shadow-sm border">
                    <h2 className="font-semibold text-slate-700 mb-4">Quick GET Checks</h2>
                    <div className="flex gap-3">
                        <button
                            onClick={() => testGet("health")}
                            disabled={loading}
                            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 font-medium disabled:opacity-50 transition-colors"
                        >
                            GET /health
                        </button>
                        <button
                            onClick={() => testGet("models")}
                            disabled={loading}
                            className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50 transition-colors"
                        >
                            GET /v1/models
                        </button>
                    </div>
                </div>

                {/* Chat Completion Tests */}
                <div className="bg-white rounded-xl p-6 shadow-sm border">
                    <h2 className="font-semibold text-slate-700 mb-4">POST Completion Test</h2>
                    <form onSubmit={testPost} className="space-y-4">
                        {/* Endpoint selector */}
                        <div className="flex gap-3">
                            <label className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg border-2 cursor-pointer font-medium transition-colors ${endpoint === "chat" ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-600"}`}>
                                <input type="radio" className="hidden" checked={endpoint === "chat"} onChange={() => setEndpoint("chat")} />
                                POST /v1/chat/completions
                            </label>
                            <label className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg border-2 cursor-pointer font-medium transition-colors ${endpoint === "messages" ? "border-purple-600 bg-purple-50 text-purple-800" : "border-slate-200 text-slate-600"}`}>
                                <input type="radio" className="hidden" checked={endpoint === "messages"} onChange={() => setEndpoint("messages")} />
                                POST /v1/messages
                            </label>
                        </div>

                        {/* Model input */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Model</label>
                            <input
                                type="text"
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="e.g. claude-3.5-sonnet, gpt-4o"
                            />
                        </div>

                        {/* Prompt */}
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Prompt</label>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={3}
                                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !prompt.trim()}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50 transition-colors"
                        >
                            {loading ? "Sending..." : "Send Request"}
                        </button>
                    </form>
                </div>

                {/* Results panel */}
                {result && (
                    <div className={`rounded-xl p-5 border ${result.ok ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                        <div className="flex items-center gap-2 mb-3">
                            <span className={`text-lg font-bold ${result.ok ? "text-green-700" : "text-red-700"}`}>
                                {result.ok ? "✅ Success" : "❌ Error"}
                            </span>
                            {result.url && <span className="text-xs text-slate-500 font-mono">{result.url}</span>}
                        </div>
                        <pre className="text-sm whitespace-pre-wrap overflow-auto max-h-64 text-slate-800 font-mono bg-white bg-opacity-60 p-3 rounded-lg">
                            {typeof result.data === "string" ? result.data : JSON.stringify(result.data, null, 2)}
                            {result.error && result.error}
                        </pre>
                    </div>
                )}

                <p className="text-center text-xs text-slate-400 mt-4">
                    <a href="/" className="underline">← Back to Presentation Generator</a>
                </p>
            </div>
        </div>
    );
}
