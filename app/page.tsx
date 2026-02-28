'use client';

import { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import PPTCreator from './components/PPTCreator';
import SparkPages from './components/SparkPages';

interface ProxyModel {
  id: string;
  name: string;
  family: string;
  maxInputTokens: number;
}

// Shared hook to fetch models from the proxy
function useModels() {
  const [models, setModels] = useState<ProxyModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchModels = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      if (data.models && data.models.length > 0) {
        setModels(data.models);
      } else {
        setError(data.error || 'No models found. Is the Copilot Proxy running?');
      }
    } catch (e: any) {
      setError('Cannot connect to proxy. Start the Copilot Proxy Server in VS Code.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchModels(); }, []);

  return { models, loading, error, refetch: fetchModels };
}

// Inline proxy test panel
function ProxyTestPanel({ models, modelsLoading, modelsError, refetchModels }: {
  models: ProxyModel[];
  modelsLoading: boolean;
  modelsError: string;
  refetchModels: () => void;
}) {
  const [prompt, setPrompt] = useState('Say hello in one sentence.');
  const [model, setModel] = useState('');
  const [endpoint, setEndpoint] = useState<'chat' | 'messages'>('chat');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Set default model when models load
  useEffect(() => {
    if (models.length > 0 && !model) {
      setModel(models[0].id);
    }
  }, [models]);

  const testGet = async (target: 'health' | 'models') => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/test-proxy?endpoint=${target}`);
      const data = await res.json();
      setResult({ ok: data.ok, data });
      // If we just fetched models, refresh the dropdown too
      if (target === 'models') refetchModels();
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
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">🔌 Copilot Proxy Tester</h2>
        <p className="text-gray-500 mt-1">Test all proxy endpoints</p>
      </div>

      {/* GET Tests */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold text-gray-700 mb-4">Quick GET Checks</h3>
        <div className="flex gap-3">
          <button onClick={() => testGet('health')} disabled={loading}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 font-medium disabled:opacity-50">
            GET /health
          </button>
          <button onClick={() => testGet('models')} disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50">
            GET /v1/models
          </button>
        </div>
      </div>

      {/* POST Tests */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold text-gray-700 mb-4">POST Completion Test</h3>
        <form onSubmit={testPost} className="space-y-4">
          <div className="flex gap-3">
            <label className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg border-2 cursor-pointer font-medium transition-colors ${endpoint === 'chat' ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-gray-200 text-gray-600'}`}>
              <input type="radio" className="hidden" checked={endpoint === 'chat'} onChange={() => setEndpoint('chat')} />
              /v1/chat/completions
            </label>
            <label className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg border-2 cursor-pointer font-medium transition-colors ${endpoint === 'messages' ? 'border-purple-600 bg-purple-50 text-purple-800' : 'border-gray-200 text-gray-600'}`}>
              <input type="radio" className="hidden" checked={endpoint === 'messages'} onChange={() => setEndpoint('messages')} />
              /v1/messages
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Model</label>
            {modelsLoading ? (
              <p className="text-sm text-gray-400 py-2">Loading models from proxy...</p>
            ) : modelsError ? (
              <div>
                <p className="text-sm text-red-500 mb-1">{modelsError}</p>
                <input type="text" value={model} onChange={(e) => setModel(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Type model name manually" />
              </div>
            ) : (
              <select value={model} onChange={(e) => setModel(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                {models.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.family || m.id})</option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Prompt</label>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <button type="submit" disabled={loading || !prompt.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50">
            {loading ? 'Sending...' : 'Send Request'}
          </button>
        </form>
      </div>

      {/* Results */}
      {result && (
        <div className={`rounded-lg p-5 border ${result.ok ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-lg font-bold ${result.ok ? 'text-green-700' : 'text-red-700'}`}>
              {result.ok ? '✅ Success' : '❌ Error'}
            </span>
            {result.url && <span className="text-xs text-gray-500 font-mono">{result.url}</span>}
          </div>
          <pre className="text-sm whitespace-pre-wrap overflow-auto max-h-64 text-gray-800 font-mono bg-white bg-opacity-60 p-3 rounded-lg">
            {typeof result.data === 'string' ? result.data : JSON.stringify(result.data, null, 2)}
            {result.error && result.error}
          </pre>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'ppt' | 'proxy' | 'spark'>('ppt');
  const { models, loading: modelsLoading, error: modelsError, refetch: refetchModels } = useModels();

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'ppt' && <PPTCreator models={models} />}
        {activeTab === 'proxy' && (
          <ProxyTestPanel
            models={models}
            modelsLoading={modelsLoading}
            modelsError={modelsError}
            refetchModels={refetchModels}
          />
        )}
        {activeTab === 'spark' && <SparkPages />}
      </main>
    </div>
  );
}
