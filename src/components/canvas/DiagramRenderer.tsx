'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DiagramFormat } from '../../models/DiagramTypes';
import { DiagramTheme } from '../../themes/diagramThemes';
import { useThemeStore } from '../../stores/themeStore';

interface DiagramRendererProps {
  code: string;
  format: DiagramFormat;
  theme: DiagramTheme;
  zoom: number;
  pan: { x: number; y: number };
}

export default function DiagramRenderer({ code, format, theme, zoom, pan }: DiagramRendererProps) {
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';

  useEffect(() => {
    if (!code.trim()) {
      setSvgContent('');
      setError('');
      return;
    }

    const renderDiagram = async () => {
      setLoading(true);
      setError('');

      try {
        if (format === 'mermaid') {
          await renderMermaid(code, theme);
        } else {
          await renderPlantUML(code);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render diagram');
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(renderDiagram, 500);
    return () => clearTimeout(timeout);
  }, [code, format, theme]);

  const renderMermaid = async (code: string, theme: DiagramTheme) => {
    try {
      const mermaid = (await import('mermaid')).default;
      mermaid.initialize({
        startOnLoad: false,
        theme: theme.mermaidTheme as 'default' | 'dark' | 'forest' | 'neutral',
        securityLevel: 'loose',
      });

      const id = `mermaid-${Date.now()}`;
      const { svg } = await mermaid.render(id, code);
      setSvgContent(svg);
    } catch (err) {
      throw new Error(`Mermaid render error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const renderPlantUML = async (code: string) => {
    try {
      const plantumlEncoder = await import('plantuml-encoder');
      const encoded = plantumlEncoder.encode(code);
      const url = `https://www.plantuml.com/plantuml/svg/${encoded}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error(`PlantUML server error: ${response.status}`);
      const svg = await response.text();
      setSvgContent(svg);
    } catch (err) {
      throw new Error(`PlantUML render error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  if (!code.trim()) {
    return (
      <div className={`flex items-center justify-center h-full ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M9 21V9" />
          </svg>
          <p className="text-sm">No diagram to render</p>
          <p className="text-xs mt-1">Use the AI chat or code editor to create a diagram</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full overflow-hidden" ref={containerRef}>
      {loading && (
        <div className="absolute top-2 right-2 z-10">
          <div className={`px-3 py-1.5 rounded text-xs flex items-center gap-2 ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-white text-gray-600'} shadow`}>
            <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            Rendering...
          </div>
        </div>
      )}

      {error && (
        <div className="absolute top-2 left-2 right-2 z-10">
          <div className="bg-red-100 text-red-700 px-3 py-2 rounded text-xs border border-red-200">
            {error}
          </div>
        </div>
      )}

      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        {svgContent && (
          <div
            className="diagram-svg-container"
            dangerouslySetInnerHTML={{ __html: svgContent }}
            style={{ maxWidth: '100%', maxHeight: '100%' }}
          />
        )}
      </div>
    </div>
  );
}
