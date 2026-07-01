'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { useDiagramStore } from '../../stores/diagramStore';
import { useThemeStore } from '../../stores/themeStore';
import { DiagramType, DiagramTypeInfo, DiagramFormat } from '../../models/DiagramTypes';

export default function AIChatPanel() {
  const [input, setInput] = useState('');
  const [selectedType, setSelectedType] = useState<DiagramType>(DiagramType.CLASS);
  const [selectedFormat, setSelectedFormat] = useState<DiagramFormat>('plantuml');
  const [mode, setMode] = useState<'generate' | 'adjust' | 'document' | 'code'>('generate');
  const [codeLanguage, setCodeLanguage] = useState('typescript');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, isLoading, generateDiagram, adjustDiagram, generateDocument, generateCodeFromDiagram, aiProvider, aiApiKey, setAiConfig } = useChatStore();
  const { currentCode, currentFormat, setCode, parseCode, setFormat } = useDiagramStore();
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';

  const [showSettings, setShowSettings] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(aiApiKey);
  const [tempModel, setTempModel] = useState('gpt-4');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;
    const prompt = input;
    setInput('');

    let resultCode = '';
    switch (mode) {
      case 'generate':
        resultCode = await generateDiagram(prompt, selectedType, selectedFormat);
        break;
      case 'adjust':
        resultCode = await adjustDiagram(prompt, currentCode, currentFormat);
        break;
      case 'document':
        await generateDocument(prompt, '', [currentCode]);
        return;
      case 'code':
        resultCode = await generateCodeFromDiagram(currentCode, currentFormat, codeLanguage);
        return;
    }

    if (resultCode) {
      setCode(resultCode);
      setFormat(selectedFormat);
      parseCode(resultCode, selectedFormat);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const applyDiagramFromMessage = (code: string, format: DiagramFormat) => {
    setCode(code);
    setFormat(format);
    parseCode(code, format);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`p-3 border-b flex items-center justify-between ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <h2 className="font-semibold text-sm">AI Assistant</h2>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`p-1.5 rounded text-xs ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="AI Settings"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className={`p-3 border-b space-y-2 ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'}`}>
          <div>
            <label className="text-xs font-medium block mb-1">AI Provider</label>
            <select
              value={aiProvider}
              onChange={(e) => setAiConfig({ provider: e.target.value as 'openai' | 'mock' })}
              className={`w-full text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            >
              <option value="mock">Mock (Demo)</option>
              <option value="openai">OpenAI</option>
            </select>
          </div>
          {aiProvider === 'openai' && (
            <>
              <div>
                <label className="text-xs font-medium block mb-1">API Key</label>
                <input
                  type="password"
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  onBlur={() => setAiConfig({ apiKey: tempApiKey })}
                  placeholder="sk-..."
                  className={`w-full text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Model</label>
                <select
                  value={tempModel}
                  onChange={(e) => { setTempModel(e.target.value); setAiConfig({ model: e.target.value }); }}
                  className={`w-full text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                >
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                </select>
              </div>
            </>
          )}
        </div>
      )}

      {/* Mode Selector */}
      <div className={`p-2 border-b flex gap-1 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        {([
          { value: 'generate', label: 'Generate' },
          { value: 'adjust', label: 'Adjust' },
          { value: 'document', label: 'Document' },
          { value: 'code', label: 'Code' },
        ] as const).map(m => (
          <button
            key={m.value}
            onClick={() => setMode(m.value)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              mode === m.value
                ? 'bg-indigo-600 text-white'
                : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Options */}
      {(mode === 'generate') && (
        <div className={`p-2 border-b space-y-2 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex gap-2">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as DiagramType)}
              className={`flex-1 text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            >
              {Object.entries(DiagramTypeInfo).map(([key, info]) => (
                <option key={key} value={key}>{info.label}</option>
              ))}
            </select>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value as DiagramFormat)}
              className={`text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            >
              <option value="plantuml">PlantUML</option>
              <option value="mermaid">Mermaid</option>
            </select>
          </div>
        </div>
      )}

      {mode === 'code' && (
        <div className={`p-2 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <select
            value={codeLanguage}
            onChange={(e) => setCodeLanguage(e.target.value)}
            className={`w-full text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
          >
            <option value="typescript">TypeScript</option>
            <option value="java">Java</option>
            <option value="python">Python</option>
            <option value="go">Go</option>
            <option value="csharp">C#</option>
          </select>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <div className={`text-center py-8 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <p className="text-sm">Start a conversation</p>
            <p className="text-xs mt-1">Describe the diagram you want to create</p>
          </div>
        )}
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
              msg.role === 'user'
                ? 'bg-indigo-600 text-white'
                : isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-100 text-gray-800'
            }`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.diagramCode && (
                <button
                  onClick={() => applyDiagramFromMessage(msg.diagramCode!, msg.diagramFormat || 'plantuml')}
                  className={`mt-2 text-xs px-2 py-1 rounded ${
                    msg.role === 'user'
                      ? 'bg-indigo-500 hover:bg-indigo-400'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  Apply to Editor
                </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className={`rounded-lg px-3 py-2 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`p-3 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              mode === 'generate' ? 'Describe the diagram you want...' :
              mode === 'adjust' ? 'Describe how to adjust the diagram...' :
              mode === 'document' ? 'Describe the document to generate...' :
              'Describe the code to generate...'
            }
            className={`flex-1 text-sm p-2 rounded border resize-none ${isDark ? 'bg-gray-700 border-gray-600 placeholder-gray-500' : 'bg-white border-gray-300 placeholder-gray-400'}`}
            rows={2}
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !input.trim()}
            className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors self-end"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
