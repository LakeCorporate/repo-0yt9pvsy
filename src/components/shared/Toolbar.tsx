'use client';

import React from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useDiagramStore } from '../../stores/diagramStore';
import { useThemeStore } from '../../stores/themeStore';
import ThemeSelector from './ThemeSelector';

interface ToolbarProps {
  onShowTemplates: () => void;
}

export default function Toolbar({ onShowTemplates }: ToolbarProps) {
  const { getActiveProject, getActiveDiagram } = useProjectStore();
  const { undo, redo, undoStack, redoStack, isDirty } = useDiagramStore();
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';

  const project = getActiveProject();
  const diagram = getActiveDiagram();

  const handleExport = () => {
    const { currentCode, currentFormat } = useDiagramStore.getState();
    if (!currentCode) return;
    const ext = currentFormat === 'mermaid' ? 'mmd' : 'puml';
    const blob = new Blob([currentCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${diagram?.name || 'diagram'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center w-full gap-3">
      {/* Logo */}
      <div className="flex items-center gap-2 shrink-0">
        <svg className="w-6 h-6 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
        <span className="font-bold text-sm">AI Diagram Editor</span>
      </div>

      <div className={`w-px h-5 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-xs">
        {project && (
          <>
            <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{project.name}</span>
            {diagram && (
              <>
                <span className={isDark ? 'text-gray-600' : 'text-gray-400'}>/</span>
                <span className="font-medium">{diagram.name}</span>
                {isDirty && <span className="text-orange-500 text-[10px]">(modified)</span>}
              </>
            )}
          </>
        )}
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={undoStack.length === 0}
          className={`p-1.5 rounded disabled:opacity-30 ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="Undo"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 10h10a5 5 0 015 5v2M3 10l6 6M3 10l6-6" />
          </svg>
        </button>
        <button
          onClick={redo}
          disabled={redoStack.length === 0}
          className={`p-1.5 rounded disabled:opacity-30 ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="Redo"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10H11a5 5 0 00-5 5v2M21 10l-6 6M21 10l-6-6" />
          </svg>
        </button>

        <div className={`w-px h-5 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />

        <button
          onClick={handleExport}
          className={`p-1.5 rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="Export Diagram"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
        </button>

        <button
          onClick={onShowTemplates}
          className={`p-1.5 rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="Document Templates"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
          </svg>
        </button>

        <div className={`w-px h-5 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />

        <ThemeSelector />
      </div>
    </div>
  );
}
