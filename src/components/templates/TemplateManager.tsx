'use client';

import React, { useState, useEffect } from 'react';
import { useTemplateStore } from '../../stores/templateStore';
import { useChatStore } from '../../stores/chatStore';
import { useDiagramStore } from '../../stores/diagramStore';
import { useThemeStore } from '../../stores/themeStore';
import { DocumentTemplate, TemplateVariable } from '../../models/MetaModel';

interface TemplateManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TemplateManager({ isOpen, onClose }: TemplateManagerProps) {
  const { templates, addTemplate, updateTemplate, deleteTemplate, activeTemplateId, setActiveTemplate, initDefaultTemplates } = useTemplateStore();
  const { generateDocument } = useChatStore();
  const { currentCode } = useDiagramStore();
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';

  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editContent, setEditContent] = useState('');
  const [generatedDoc, setGeneratedDoc] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    initDefaultTemplates();
  }, [initDefaultTemplates]);

  const selectedTemplate = templates.find(t => t.id === activeTemplateId);

  const handleCreateNew = () => {
    setEditMode(true);
    setEditName('');
    setEditDescription('');
    setEditContent('# {{title}}\n\n## Overview\n{{overview}}\n\n## Details\n{{details}}');
    setActiveTemplate(null);
  };

  const handleSave = () => {
    if (activeTemplateId) {
      updateTemplate(activeTemplateId, { name: editName, description: editDescription, content: editContent });
    } else {
      const id = addTemplate({
        name: editName,
        description: editDescription,
        content: editContent,
        variables: extractVariables(editContent),
        outputFormat: 'markdown',
      });
      setActiveTemplate(id);
    }
    setEditMode(false);
  };

  const handleEdit = (template: DocumentTemplate) => {
    setActiveTemplate(template.id);
    setEditName(template.name);
    setEditDescription(template.description || '');
    setEditContent(template.content);
    setEditMode(true);
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) return;
    setIsGenerating(true);
    try {
      const doc = await generateDocument(
        `Generate a document using this template: ${selectedTemplate.name}`,
        selectedTemplate.content,
        [currentCode]
      );
      setGeneratedDoc(doc);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyDoc = () => {
    navigator.clipboard.writeText(generatedDoc);
  };

  const handleDownloadDoc = () => {
    const blob = new Blob([generatedDoc], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTemplate?.name || 'document'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative w-[900px] max-h-[80vh] rounded-xl shadow-2xl flex overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
        {/* Template List */}
        <div className={`w-64 shrink-0 border-r overflow-y-auto ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className={`p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <h2 className="font-semibold text-sm">Document Templates</h2>
          </div>
          <div className="p-2">
            <button
              onClick={handleCreateNew}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded ${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              New Template
            </button>

            {templates.map(template => (
              <button
                key={template.id}
                onClick={() => { setActiveTemplate(template.id); setEditMode(false); setGeneratedDoc(''); }}
                className={`w-full text-left px-3 py-2 text-xs rounded mt-1 ${
                  activeTemplateId === template.id
                    ? 'bg-indigo-600 text-white'
                    : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                }`}
              >
                <div className="font-medium truncate">{template.name}</div>
                <div className={`text-[10px] truncate mt-0.5 ${activeTemplateId === template.id ? 'text-indigo-200' : isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {template.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Template Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className={`p-4 border-b flex items-center justify-between ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <h3 className="font-semibold text-sm">
              {editMode ? (activeTemplateId ? 'Edit Template' : 'New Template') : (selectedTemplate?.name || 'Select a template')}
            </h3>
            <div className="flex gap-2">
              {selectedTemplate && !editMode && (
                <>
                  <button
                    onClick={() => handleEdit(selectedTemplate)}
                    className={`px-3 py-1.5 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isGenerating ? 'Generating...' : 'Generate Document'}
                  </button>
                  <button
                    onClick={() => { deleteTemplate(selectedTemplate.id); }}
                    className="px-3 py-1.5 text-xs text-red-500 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    Delete
                  </button>
                </>
              )}
              <button onClick={onClose} className={`p-1.5 rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium block mb-1">Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={`w-full text-sm p-2 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Description</label>
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className={`w-full text-sm p-2 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Template Content</label>
                  <p className={`text-[10px] mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Use {'{{variableName}}'} for placeholders. Supported types: text, diagram, list, code.
                  </p>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={15}
                    className={`w-full text-sm p-3 rounded border font-mono ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} className="px-4 py-2 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700">Save</button>
                  <button onClick={() => setEditMode(false)} className={`px-4 py-2 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>Cancel</button>
                </div>
              </div>
            ) : selectedTemplate ? (
              <div>
                {!generatedDoc ? (
                  <>
                    <div className="mb-4">
                      <h4 className="text-xs font-medium mb-2">Template Variables</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedTemplate.variables.map(v => (
                          <span
                            key={v.name}
                            className={`px-2 py-1 text-[10px] rounded ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}
                          >
                            {`{{${v.name}}}`} <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>({v.type})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className={`rounded border p-4 ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'}`}>
                      <pre className="text-xs whitespace-pre-wrap font-mono">{selectedTemplate.content}</pre>
                    </div>
                  </>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-medium">Generated Document</h4>
                      <div className="flex gap-2">
                        <button onClick={handleCopyDoc} className="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">Copy</button>
                        <button onClick={handleDownloadDoc} className="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">Download</button>
                      </div>
                    </div>
                    <div className={`rounded border p-4 ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-50'}`}>
                      <pre className="text-xs whitespace-pre-wrap font-mono">{generatedDoc}</pre>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className={`text-center py-12 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                <p className="text-sm">Select a template or create a new one</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function extractVariables(content: string): TemplateVariable[] {
  const regex = /\{\{(\w+)\}\}/g;
  const vars = new Set<string>();
  const result: TemplateVariable[] = [];
  let match;

  while ((match = regex.exec(content)) !== null) {
    const name = match[1];
    if (!vars.has(name)) {
      vars.add(name);
      result.push({
        name,
        description: name,
        type: name.toLowerCase().includes('diagram') ? 'diagram' :
              name.toLowerCase().includes('list') ? 'list' :
              name.toLowerCase().includes('code') || name.toLowerCase().includes('example') ? 'code' : 'text',
        required: true,
      });
    }
  }

  return result;
}
