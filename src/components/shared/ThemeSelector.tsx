'use client';

import React, { useState } from 'react';
import { useThemeStore } from '../../stores/themeStore';

export default function ThemeSelector() {
  const { currentThemeId, availableThemes, setTheme, uiMode, toggleUiMode } = useThemeStore();
  const isDark = uiMode === 'dark';
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        {/* UI Mode Toggle */}
        <button
          onClick={toggleUiMode}
          className={`p-1.5 rounded transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title={`Switch to ${uiMode === 'light' ? 'dark' : 'light'} mode`}
        >
          {isDark ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
        </button>

        {/* Theme Dropdown */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
        >
          <div
            className="w-3 h-3 rounded-full border"
            style={{ backgroundColor: availableThemes.find(t => t.id === currentThemeId)?.colors.primary }}
          />
          <span>{availableThemes.find(t => t.id === currentThemeId)?.name}</span>
          <svg className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className={`absolute right-0 top-full mt-1 w-56 rounded-lg shadow-lg border z-50 overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className={`px-3 py-2 text-xs font-semibold border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              Diagram Theme
            </div>
            {availableThemes.map(theme => (
              <button
                key={theme.id}
                onClick={() => { setTheme(theme.id); setIsOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs transition-colors ${
                  currentThemeId === theme.id
                    ? isDark ? 'bg-gray-700' : 'bg-indigo-50'
                    : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex gap-1">
                  {[theme.colors.primary, theme.colors.secondary, theme.colors.accent].map((color, i) => (
                    <div key={i} className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: color }} />
                  ))}
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium">{theme.name}</div>
                  <div className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{theme.description}</div>
                </div>
                {currentThemeId === theme.id && (
                  <svg className="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
