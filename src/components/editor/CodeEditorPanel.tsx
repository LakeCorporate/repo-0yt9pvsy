'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDiagramStore } from '../../stores/diagramStore';
import { useThemeStore } from '../../stores/themeStore';
import { DiagramFormat } from '../../models/DiagramTypes';
import { generateCodeFromDiagram } from '../../utils/codeGeneration';

export default function CodeEditorPanel() {
  const { currentCode, currentFormat, setCode, parseCode, convertFormat, currentDiagram } = useDiagramStore();
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';
  const [showCodeGen, setShowCodeGen] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeGenLang, setCodeGenLang] = useState('typescript');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [MonacoEditor, setMonacoEditor] = useState<React.ComponentType<Record<string, unknown>> | null>(null);

  useEffect(() => {
    import('@monaco-editor/react').then(mod => {
      setMonacoEditor(() => mod.default);
    }).catch(() => {
      // Monaco not available, fallback to textarea
    });
  }, []);

  const handleCodeChange = useCallback((value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  }, [setCode]);

  const handleApply = () => {
    parseCode(currentCode, currentFormat);
  };

  const handleFormatSwitch = (format: DiagramFormat) => {
    if (format !== currentFormat) {
      convertFormat(format);
    }
  };

  const handleGenerateCode = () => {
    if (!currentDiagram) return;
    const code = generateCodeFromDiagram(currentDiagram, codeGenLang);
    setGeneratedCode(code);
    setShowCodeGen(true);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
  };

  const handleDownloadCode = (code: string, ext: string) => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getLanguageExtension = (lang: string): string => {
    const map: Record<string, string> = {
      typescript: 'ts', java: 'java', python: 'py', go: 'go', csharp: 'cs',
    };
    return map[lang] || 'txt';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`h-10 border-b flex items-center px-3 gap-2 shrink-0 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <span className="text-xs font-medium">Code Editor</span>
        <div className={`w-px h-5 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
        <div className="flex gap-1">
          <button
            onClick={() => handleFormatSwitch('plantuml')}
            className={`px-2 py-1 text-xs rounded ${currentFormat === 'plantuml' ? 'bg-indigo-600 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            PlantUML
          </button>
          <button
            onClick={() => handleFormatSwitch('mermaid')}
            className={`px-2 py-1 text-xs rounded ${currentFormat === 'mermaid' ? 'bg-indigo-600 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            Mermaid
          </button>
        </div>
        <div className="flex-1" />
        <button
          onClick={handleApply}
          className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
        >
          Apply
        </button>
        <button
          onClick={() => handleCopyCode(currentCode)}
          className={`px-2 py-1 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="Copy Code"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        {MonacoEditor ? (
          <MonacoEditor
            height="100%"
            language={currentFormat === 'mermaid' ? 'markdown' : 'plaintext'}
            value={currentCode}
            onChange={handleCodeChange}
            theme={isDark ? 'vs-dark' : 'light'}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineNumbers: 'on',
              wordWrap: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
            }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            value={currentCode}
            onChange={(e) => setCode(e.target.value)}
            className={`w-full h-full p-3 font-mono text-sm resize-none outline-none ${
              isDark ? 'bg-gray-900 text-gray-200' : 'bg-white text-gray-900'
            }`}
            spellCheck={false}
          />
        )}
      </div>

      {/* Code Generation Footer */}
      <div className={`border-t p-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex items-center gap-2">
          <select
            value={codeGenLang}
            onChange={(e) => setCodeGenLang(e.target.value)}
            className={`text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
          >
            <option value="typescript">TypeScript</option>
            <option value="java">Java</option>
            <option value="python">Python</option>
            <option value="go">Go</option>
            <option value="csharp">C#</option>
          </select>
          <button
            onClick={handleGenerateCode}
            disabled={!currentDiagram}
            className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
          >
            Generate Code
          </button>
        </div>

        {showCodeGen && generatedCode && (
          <div className={`mt-2 rounded border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className={`flex items-center justify-between px-2 py-1 border-b ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'}`}>
              <span className="text-xs font-medium">Generated {codeGenLang} Code</span>
              <div className="flex gap-1">
                <button
                  onClick={() => handleCopyCode(generatedCode)}
                  className="text-xs px-1.5 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Copy
                </button>
                <button
                  onClick={() => handleDownloadCode(generatedCode, getLanguageExtension(codeGenLang))}
                  className="text-xs px-1.5 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Download
                </button>
                <button
                  onClick={() => setShowCodeGen(false)}
                  className="text-xs px-1.5 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
            <pre className={`p-2 text-xs overflow-auto max-h-48 font-mono ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
              <code>{generatedCode}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
