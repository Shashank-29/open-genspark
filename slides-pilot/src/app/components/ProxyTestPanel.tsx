'use client';

import { useState, useEffect } from 'react';

interface ProxyModel {
    id: string;
    name: string;
    family: string;
    maxInputTokens: number;
}

export default function ProxyTestPanel() {
    const [models, setModels] = useState<ProxyModel[]>([]);
    const [modelsLoading, setModelsLoading] = useState(true);
    const [modelsError, setModelsError] = useState('');

    const [prompt, setPrompt] = useState('Say hello in one sentence.');
    const [model, setModel] = useState('');
    const [endpoint, setEndpoint] = useState<'chat' | 'messages'>('chat');
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!result) return;
        const textToCopy = typeof result.data === 'string' ? result.data : JSON.stringify(result.data, null, 2);
        try {
            await navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    const fetchModels = async () => {
        setModelsLoading(true);
        setModelsError('');
        try {
            const res = await fetch('/api/models');
            const data = await res.json();
            if (data.models && data.models.length > 0) {
                setModels(data.models);
                if (!model) setModel(data.models[0].id);
            } else {
                setModelsError(data.error || 'No models found. Is the Copilot Proxy running?');
            }
        } catch (e: any) {
            setModelsError('Cannot connect to proxy. Start the Copilot Proxy Server in VS Code.');
        } finally {
            setModelsLoading(false);
        }
    };

    useEffect(() => {
        fetchModels();
    }, []);

    const testGet = async (target: 'health' | 'models') => {
        setLoading(true);
        setResult(null);
        try {
            const res = await fetch(`/api/test-proxy?endpoint=${target}`);
            const data = await res.json();
            setResult({ ok: data.ok, data });
            if (target === 'models') fetchModels();
        } catch (e: any) {
            setResult({ ok: false, error: e.message });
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
            const res = await fetch('/api/test-proxy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, model, endpoint }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            setResult({ ok: true, data: data.reply, url: data.url });
        } catch (e: any) {
            setResult({ ok: false, error: e.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 flex flex-col h-[calc(100vh-60px)]">
            <div className="text-center mb-4 flex-none">
                <h2 className="text-xl font-bold text-gray-900">🔌 Copilot Proxy Tester</h2>
                <p className="text-gray-500 text-sm mt-1">Test all proxy endpoints natively in Slides Pilot</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
                {/* Left Column: Controls & Form */}
                <div className="flex flex-col gap-4">
                    <div className="bg-white rounded-lg shadow-md p-4 flex-none">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick GET Checks</h3>
                        <div className="flex gap-2">
                            <button onClick={() => testGet('health')} disabled={loading}
                                className="flex-1 bg-green-600 text-white py-1.5 px-3 text-sm rounded-lg hover:bg-green-700 font-medium disabled:opacity-50">
                                GET /health
                            </button>
                            <button onClick={() => testGet('models')} disabled={loading}
                                className="flex-1 bg-indigo-600 text-white py-1.5 px-3 text-sm rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50">
                                GET /v1/models
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-4 flex-1 flex flex-col min-h-0">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex-none">POST Completion Test</h3>
                        <form onSubmit={testPost} className="flex-1 flex flex-col gap-3 min-h-0">
                            <div className="flex gap-2 flex-none">
                                <label className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs lg:text-sm rounded-lg border-2 cursor-pointer font-medium transition-colors ${endpoint === 'chat' ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-gray-200 text-gray-600'}`}>
                                    <input type="radio" className="hidden" checked={endpoint === 'chat'} onChange={() => setEndpoint('chat')} />
                                    /v1/chat/completions
                                </label>
                                <label className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs lg:text-sm rounded-lg border-2 cursor-pointer font-medium transition-colors ${endpoint === 'messages' ? 'border-purple-600 bg-purple-50 text-purple-800' : 'border-gray-200 text-gray-600'}`}>
                                    <input type="radio" className="hidden" checked={endpoint === 'messages'} onChange={() => setEndpoint('messages')} />
                                    /v1/messages
                                </label>
                            </div>
                            <div className="flex-none">
                                <label className="block text-xs font-medium text-gray-600 mb-1">Model</label>
                                {modelsLoading ? (
                                    <p className="text-xs text-gray-400 py-1.5">Loading models from proxy...</p>
                                ) : modelsError ? (
                                    <div>
                                        <p className="text-xs text-red-500 mb-1">{modelsError}</p>
                                        <input type="text" value={model} onChange={(e) => setModel(e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                            placeholder="Type model name manually" />
                                    </div>
                                ) : (
                                    <select value={model} onChange={(e) => setModel(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                                        {models.map((m) => (
                                            <option key={m.id} value={m.id}>{m.name} ({m.family || m.id})</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="flex-1 flex flex-col min-h-[80px]">
                                <label className="block text-xs font-medium text-gray-600 mb-1 flex-none">Prompt</label>
                                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
                                    className="w-full flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white resize-none" />
                            </div>
                            <button type="submit" disabled={loading || !prompt.trim()}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 text-sm rounded-lg disabled:opacity-50 flex-none">
                                {loading ? 'Sending...' : 'Send Request'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Column: Output JSON / Result Screen */}
                <div className="bg-white rounded-lg shadow-md border border-gray-200 flex flex-col h-full overflow-hidden min-h-[300px]">
                    <div className="bg-slate-50 border-b border-gray-200 px-3 py-2 flex items-center justify-between flex-none">
                        <div className="flex items-center gap-3">
                            <h3 className="text-sm font-semibold text-gray-700">Output Playground</h3>
                            {result && (
                                <span className={`text-xs font-bold px-2 py-0.5 rounded ${result.ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {result.ok ? '✅ Success' : '❌ Error'}
                                </span>
                            )}
                        </div>
                        {result && result.data && (
                            <button
                                onClick={handleCopy}
                                className="text-xs px-2 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700 font-medium transition-colors"
                            >
                                {copied ? '✓ Copied' : 'Copy'}
                            </button>
                        )}
                    </div>
                    <div className="p-3 flex-1 overflow-y-auto bg-slate-900">
                        {!result ? (
                            <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                                {"// Waiting for request..."}
                            </div>
                        ) : (
                            <pre className="text-xs whitespace-pre-wrap font-mono text-green-400">
                                {result.url && <div className="text-blue-400 mb-3 font-semibold uppercase tracking-wider block border-b border-slate-700 pb-1.5">POST {result.url}</div>}
                                {typeof result.data === 'string' ? result.data : JSON.stringify(result.data, null, 2)}
                                {result.error && <span className="text-red-400">{result.error}</span>}
                            </pre>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
