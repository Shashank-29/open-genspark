'use client';

import { useState } from 'react';
import Navigation from './components/Navigation';
import PPTCreator from './components/PPTCreator';
import ProxyTestPanel from './components/ProxyTestPanel';
export default function Home() {
  const [activeTab, setActiveTab] = useState<'ppt' | 'proxy'>('ppt');

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="h-[calc(100vh-60px)]">
        {activeTab === 'ppt' && <PPTCreator />}
        {activeTab === 'proxy' && <ProxyTestPanel />}
      </main>
    </div>
  );
}
