'use client';

import React, { useState } from 'react';
import { DiagramNode, ClassMember } from '../../models/MetaModel';
import { NodeType } from '../../models/DiagramTypes';
import { useThemeStore } from '../../stores/themeStore';

interface NodePropertiesPanelProps {
  node: DiagramNode;
  onUpdate: (updates: Partial<DiagramNode>) => void;
  onClose: () => void;
}

export default function NodePropertiesPanel({ node, onUpdate, onClose }: NodePropertiesPanelProps) {
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrType, setNewAttrType] = useState('');
  const [newMethodName, setNewMethodName] = useState('');
  const [newMethodReturn, setNewMethodReturn] = useState('');

  const inputClasses = `w-full text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`;

  const addAttribute = () => {
    if (!newAttrName.trim()) return;
    const attr: ClassMember = { name: newAttrName, type: newAttrType, visibility: '+' };
    onUpdate({ attributes: [...(node.attributes || []), attr] });
    setNewAttrName('');
    setNewAttrType('');
  };

  const removeAttribute = (index: number) => {
    const attrs = [...(node.attributes || [])];
    attrs.splice(index, 1);
    onUpdate({ attributes: attrs });
  };

  const addMethod = () => {
    if (!newMethodName.trim()) return;
    const method: ClassMember = { name: newMethodName, returnType: newMethodReturn, visibility: '+' };
    onUpdate({ methods: [...(node.methods || []), method] });
    setNewMethodName('');
    setNewMethodReturn('');
  };

  const removeMethod = (index: number) => {
    const methods = [...(node.methods || [])];
    methods.splice(index, 1);
    onUpdate({ methods });
  };

  return (
    <div className={`w-64 border-l overflow-y-auto ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className={`p-3 border-b flex items-center justify-between ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <h3 className="text-xs font-semibold">Node Properties</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-3 space-y-3">
        {/* Label */}
        <div>
          <label className="text-xs font-medium block mb-1">Label</label>
          <input
            type="text"
            value={node.label}
            onChange={(e) => onUpdate({ label: e.target.value })}
            className={inputClasses}
          />
        </div>

        {/* Type */}
        <div>
          <label className="text-xs font-medium block mb-1">Type</label>
          <select
            value={node.type}
            onChange={(e) => onUpdate({ type: e.target.value as NodeType })}
            className={inputClasses}
          >
            {Object.values(NodeType).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Stereotype */}
        <div>
          <label className="text-xs font-medium block mb-1">Stereotype</label>
          <input
            type="text"
            value={node.stereotype || ''}
            onChange={(e) => onUpdate({ stereotype: e.target.value })}
            className={inputClasses}
            placeholder="e.g., service, entity"
          />
        </div>

        {/* Position */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium block mb-1">X</label>
            <input
              type="number"
              value={Math.round(node.position.x)}
              onChange={(e) => onUpdate({ position: { ...node.position, x: parseInt(e.target.value) || 0 } })}
              className={inputClasses}
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1">Y</label>
            <input
              type="number"
              value={Math.round(node.position.y)}
              onChange={(e) => onUpdate({ position: { ...node.position, y: parseInt(e.target.value) || 0 } })}
              className={inputClasses}
            />
          </div>
        </div>

        {/* Style */}
        <div>
          <label className="text-xs font-medium block mb-1">Background Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={node.style.backgroundColor || '#FFFFFF'}
              onChange={(e) => onUpdate({ style: { ...node.style, backgroundColor: e.target.value } })}
              className="w-8 h-8 rounded cursor-pointer"
            />
            <input
              type="text"
              value={node.style.backgroundColor || '#FFFFFF'}
              onChange={(e) => onUpdate({ style: { ...node.style, backgroundColor: e.target.value } })}
              className={inputClasses}
            />
          </div>
        </div>

        {/* Attributes */}
        <div>
          <label className="text-xs font-medium block mb-1">Attributes</label>
          {node.attributes?.map((attr, i) => (
            <div key={i} className="flex items-center gap-1 mb-1">
              <span className="text-xs flex-1 truncate">{attr.visibility}{attr.name}{attr.type ? `: ${attr.type}` : ''}</span>
              <button onClick={() => removeAttribute(i)} className="text-red-400 hover:text-red-600 shrink-0">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
          <div className="flex gap-1 mt-1">
            <input
              type="text"
              value={newAttrName}
              onChange={(e) => setNewAttrName(e.target.value)}
              placeholder="name"
              className={`flex-1 text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            />
            <input
              type="text"
              value={newAttrType}
              onChange={(e) => setNewAttrType(e.target.value)}
              placeholder="type"
              className={`w-16 text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            />
            <button onClick={addAttribute} className="text-xs px-1.5 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">+</button>
          </div>
        </div>

        {/* Methods */}
        <div>
          <label className="text-xs font-medium block mb-1">Methods</label>
          {node.methods?.map((method, i) => (
            <div key={i} className="flex items-center gap-1 mb-1">
              <span className="text-xs flex-1 truncate">{method.visibility}{method.name}(){method.returnType ? `: ${method.returnType}` : ''}</span>
              <button onClick={() => removeMethod(i)} className="text-red-400 hover:text-red-600 shrink-0">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
          <div className="flex gap-1 mt-1">
            <input
              type="text"
              value={newMethodName}
              onChange={(e) => setNewMethodName(e.target.value)}
              placeholder="method"
              className={`flex-1 text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            />
            <input
              type="text"
              value={newMethodReturn}
              onChange={(e) => setNewMethodReturn(e.target.value)}
              placeholder="return"
              className={`w-16 text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            />
            <button onClick={addMethod} className="text-xs px-1.5 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
