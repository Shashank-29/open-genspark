'use client';

import { clsx } from 'clsx';
import { FiSliders, FiStar, FiZap } from 'react-icons/fi';

interface NavigationProps {
  activeTab: 'ppt' | 'proxy' | 'spark';
  onTabChange: (tab: 'ppt' | 'proxy' | 'spark') => void;
}

export default function Navigation({ activeTab, onTabChange }: NavigationProps) {
  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-gray-800">AI Presentation Generator</h1>
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => onTabChange('ppt')}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                activeTab === 'ppt'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-200'
              )}
            >
              <FiSliders className="w-4 h-4" />
              <span>PowerPoint</span>
            </button>
            <button
              onClick={() => onTabChange('proxy')}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                activeTab === 'proxy'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-200'
              )}
            >
              <FiZap className="w-4 h-4" />
              <span>Proxy Test</span>
            </button>
            <button
              onClick={() => onTabChange('spark')}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                activeTab === 'spark'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-200'
              )}
            >
              <FiStar className="w-4 h-4" />
              <span>Spark Pages</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}