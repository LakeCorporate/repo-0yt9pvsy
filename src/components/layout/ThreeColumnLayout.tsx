'use client';

import React, { useState } from 'react';
import { useThemeStore } from '../../stores/themeStore';

interface ThreeColumnLayoutProps {
  leftPanel: React.ReactNode;
  centerPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  toolbar?: React.ReactNode;
}

export default function ThreeColumnLayout({ leftPanel, centerPanel, rightPanel, toolbar }: ThreeColumnLayoutProps) {
  const [leftWidth] = useState(320);
  const [rightWidth] = useState(400);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);
  const { uiMode } = useThemeStore();

  const isDark = uiMode === 'dark';

  return (
    <div className={`h-screen flex flex-col ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      {toolbar && (
        <div className={`h-12 border-b flex items-center px-4 shrink-0 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          {toolbar}
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div
          className={`shrink-0 border-r overflow-hidden flex flex-col transition-all duration-200 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
          style={{ width: isLeftCollapsed ? 0 : leftWidth }}
        >
          {!isLeftCollapsed && leftPanel}
        </div>

        {/* Left Toggle */}
        <button
          onClick={() => setIsLeftCollapsed(!isLeftCollapsed)}
          className={`w-5 shrink-0 flex items-center justify-center cursor-pointer hover:bg-indigo-100 transition-colors ${isDark ? 'hover:bg-gray-600' : ''}`}
          title={isLeftCollapsed ? 'Show Chat Panel' : 'Hide Chat Panel'}
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={isLeftCollapsed ? 'M9 18l6-6-6-6' : 'M15 18l-6-6 6-6'} />
          </svg>
        </button>

        {/* Center Panel */}
        <div className="flex-1 overflow-hidden flex flex-col min-w-0">
          {centerPanel}
        </div>

        {/* Right Toggle */}
        <button
          onClick={() => setIsRightCollapsed(!isRightCollapsed)}
          className={`w-5 shrink-0 flex items-center justify-center cursor-pointer hover:bg-indigo-100 transition-colors ${isDark ? 'hover:bg-gray-600' : ''}`}
          title={isRightCollapsed ? 'Show Code Panel' : 'Hide Code Panel'}
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={isRightCollapsed ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
          </svg>
        </button>

        {/* Right Panel */}
        <div
          className={`shrink-0 border-l overflow-hidden flex flex-col transition-all duration-200 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
          style={{ width: isRightCollapsed ? 0 : rightWidth }}
        >
          {!isRightCollapsed && rightPanel}
        </div>
      </div>
    </div>
  );
}
