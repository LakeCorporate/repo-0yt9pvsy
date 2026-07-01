'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useDiagramStore } from '../../stores/diagramStore';
import { useThemeStore } from '../../stores/themeStore';
import { DiagramNode, generateId } from '../../models/MetaModel';
import { NodeType, EdgeType } from '../../models/DiagramTypes';
import DiagramRenderer from './DiagramRenderer';
import NodePropertiesPanel from './NodePropertiesPanel';

export default function CanvasEditor() {
  const {
    currentDiagram, currentCode, currentFormat,
    selectedNodeIds, selectNodes, toggleNodeSelection, clearSelection,
    moveNode, addNode, deleteNodes, addEdge, deleteEdges,
    updateNode, selectedEdgeIds,
  } = useDiagramStore();
  const { uiMode, currentTheme } = useThemeStore();
  const isDark = uiMode === 'dark';

  const canvasRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'visual' | 'rendered'>('rendered');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [dragNode, setDragNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showProperties, setShowProperties] = useState(false);
  const [connectMode, setConnectMode] = useState(false);
  const [connectSource, setConnectSource] = useState<string | null>(null);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(z => Math.min(Math.max(z * delta, 0.2), 5));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('wheel', handleWheel, { passive: false });
      return () => canvas.removeEventListener('wheel', handleWheel);
    }
  }, [handleWheel]);

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current || (e.target as HTMLElement).classList.contains('canvas-bg')) {
      if (e.button === 1 || (e.button === 0 && e.altKey)) {
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      } else {
        clearSelection();
      }
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    }
    if (dragNode && currentDiagram) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x = (e.clientX - rect.left - pan.x) / zoom - dragOffset.x;
        const y = (e.clientY - rect.top - pan.y) / zoom - dragOffset.y;
        moveNode(dragNode, x, y);
      }
    }
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setDragNode(null);
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();

    if (connectMode) {
      if (!connectSource) {
        setConnectSource(nodeId);
      } else if (connectSource !== nodeId) {
        addEdge({
          id: generateId(),
          source: connectSource,
          target: nodeId,
          type: EdgeType.ASSOCIATION,
          style: { lineColor: '#333', lineWidth: 1, lineStyle: 'solid' },
          properties: {},
        });
        setConnectSource(null);
        setConnectMode(false);
      }
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      toggleNodeSelection(nodeId);
    } else {
      selectNodes([nodeId]);
    }

    const node = currentDiagram?.nodes.find(n => n.id === nodeId);
    if (node) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({
          x: (e.clientX - rect.left - pan.x) / zoom - node.position.x,
          y: (e.clientY - rect.top - pan.y) / zoom - node.position.y,
        });
        setDragNode(nodeId);
      }
    }
  };

  const handleAddNode = () => {
    const newNode: DiagramNode = {
      id: generateId(),
      type: NodeType.CLASS,
      label: `NewNode${(currentDiagram?.nodes.length || 0) + 1}`,
      position: { x: 200 + Math.random() * 100, y: 200 + Math.random() * 100 },
      style: { backgroundColor: '#FFFFFF', borderColor: '#333333', textColor: '#000000' },
      properties: {},
      attributes: [],
      methods: [],
    };
    addNode(newNode);
  };

  const handleDeleteSelected = () => {
    if (selectedNodeIds.length > 0) {
      deleteNodes(selectedNodeIds);
    }
    if (selectedEdgeIds.length > 0) {
      deleteEdges(selectedEdgeIds);
    }
  };

  const selectedNode = currentDiagram?.nodes.find(n => selectedNodeIds.includes(n.id));

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className={`h-10 border-b flex items-center px-3 gap-2 shrink-0 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex gap-1">
          <button
            onClick={() => setViewMode('rendered')}
            className={`px-2 py-1 text-xs rounded ${viewMode === 'rendered' ? 'bg-indigo-600 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            Rendered
          </button>
          <button
            onClick={() => setViewMode('visual')}
            className={`px-2 py-1 text-xs rounded ${viewMode === 'visual' ? 'bg-indigo-600 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            Visual
          </button>
        </div>
        <div className={`w-px h-5 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />

        {viewMode === 'visual' && (
          <>
            <button onClick={handleAddNode} className={`px-2 py-1 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`} title="Add Node">
              + Node
            </button>
            <button
              onClick={() => { setConnectMode(!connectMode); setConnectSource(null); }}
              className={`px-2 py-1 text-xs rounded ${connectMode ? 'bg-green-600 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              title="Connect Nodes"
            >
              Connect
            </button>
            <button
              onClick={handleDeleteSelected}
              disabled={selectedNodeIds.length === 0 && selectedEdgeIds.length === 0}
              className={`px-2 py-1 text-xs rounded disabled:opacity-30 ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} text-red-500`}
              title="Delete Selected"
            >
              Delete
            </button>
            <button
              onClick={() => setShowProperties(!showProperties)}
              className={`px-2 py-1 text-xs rounded ${showProperties ? 'bg-indigo-600 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              Properties
            </button>
            <div className={`w-px h-5 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
          </>
        )}

        <button onClick={() => setZoom(z => Math.min(z * 1.2, 5))} className={`px-1.5 py-1 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>+</button>
        <span className="text-xs w-12 text-center">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.max(z * 0.8, 0.2))} className={`px-1.5 py-1 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>-</button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className={`px-2 py-1 text-xs rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>Reset</button>

        {connectMode && connectSource && (
          <span className="text-xs text-green-500 ml-2">Click target node to connect...</span>
        )}
      </div>

      {/* Canvas Area */}
      <div className="flex flex-1 overflow-hidden">
        <div
          ref={canvasRef}
          className={`flex-1 overflow-hidden cursor-${isPanning ? 'grabbing' : connectMode ? 'crosshair' : 'default'} relative`}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
        >
          {viewMode === 'rendered' ? (
            <DiagramRenderer
              code={currentCode}
              format={currentFormat}
              theme={currentTheme}
              zoom={zoom}
              pan={pan}
            />
          ) : (
            <div
              className="canvas-bg absolute inset-0"
              style={{
                backgroundImage: isDark
                  ? 'radial-gradient(circle, #374151 1px, transparent 1px)'
                  : 'radial-gradient(circle, #D1D5DB 1px, transparent 1px)',
                backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
                backgroundPosition: `${pan.x}px ${pan.y}px`,
              }}
            >
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '0 0' }}
              >
                {currentDiagram?.edges.map(edge => {
                  const source = currentDiagram.nodes.find(n => n.id === edge.source);
                  const target = currentDiagram.nodes.find(n => n.id === edge.target);
                  if (!source || !target) return null;
                  const sx = source.position.x + 75;
                  const sy = source.position.y + 30;
                  const tx = target.position.x + 75;
                  const ty = target.position.y + 30;
                  return (
                    <g key={edge.id}>
                      <line
                        x1={sx} y1={sy} x2={tx} y2={ty}
                        stroke={edge.style.lineColor || '#666'}
                        strokeWidth={edge.style.lineWidth || 1}
                        strokeDasharray={edge.style.lineStyle === 'dashed' ? '5,5' : edge.style.lineStyle === 'dotted' ? '2,2' : undefined}
                        markerEnd="url(#arrowhead)"
                      />
                      {edge.label && (
                        <text
                          x={(sx + tx) / 2} y={(sy + ty) / 2 - 5}
                          textAnchor="middle"
                          fill={isDark ? '#9CA3AF' : '#666'}
                          fontSize="11"
                        >
                          {edge.label}
                        </text>
                      )}
                    </g>
                  );
                })}
                <defs>
                  <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
                  </marker>
                </defs>
              </svg>

              {currentDiagram?.nodes.map(node => (
                <div
                  key={node.id}
                  className={`absolute select-none rounded border shadow-sm cursor-pointer transition-shadow ${
                    selectedNodeIds.includes(node.id)
                      ? 'ring-2 ring-indigo-500 shadow-lg'
                      : 'hover:shadow-md'
                  } ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  style={{
                    left: node.position.x * zoom + pan.x,
                    top: node.position.y * zoom + pan.y,
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                    minWidth: 150,
                  }}
                  onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                  onDoubleClick={() => { selectNodes([node.id]); setShowProperties(true); }}
                >
                  {/* Node Header */}
                  <div className={`px-3 py-1.5 text-xs font-bold text-center border-b ${
                    isDark ? 'border-gray-600 bg-gray-600' : 'border-gray-200 bg-gray-50'
                  }`}>
                    {node.stereotype && <div className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>&laquo;{node.stereotype}&raquo;</div>}
                    <div>{node.label}</div>
                    <div className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{node.type}</div>
                  </div>

                  {/* Attributes */}
                  {node.attributes && node.attributes.length > 0 && (
                    <div className={`px-3 py-1 border-b text-[11px] ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
                      {node.attributes.map((attr, i) => (
                        <div key={i} className="truncate">
                          <span className="text-indigo-500">{attr.visibility}</span>
                          {attr.name}{attr.type ? `: ${attr.type}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Methods */}
                  {node.methods && node.methods.length > 0 && (
                    <div className="px-3 py-1 text-[11px]">
                      {node.methods.map((method, i) => (
                        <div key={i} className="truncate">
                          <span className="text-green-500">{method.visibility}</span>
                          {method.name}({method.parameters || ''}){method.returnType ? `: ${method.returnType}` : ''}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Properties Panel */}
        {showProperties && selectedNode && viewMode === 'visual' && (
          <NodePropertiesPanel
            node={selectedNode}
            onUpdate={(updates) => updateNode(selectedNode.id, updates)}
            onClose={() => setShowProperties(false)}
          />
        )}
      </div>
    </div>
  );
}
