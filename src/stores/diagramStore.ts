import { create } from 'zustand';
import { Diagram, DiagramNode, DiagramEdge } from '../models/MetaModel';
import { DiagramFormat } from '../models/DiagramTypes';
import { ConverterRegistry } from '../converters/ConverterRegistry';

interface DiagramState {
  currentDiagram: Diagram | null;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
  currentCode: string;
  currentFormat: DiagramFormat;
  undoStack: Diagram[];
  redoStack: Diagram[];
  isDirty: boolean;

  // Set diagram
  setDiagram: (diagram: Diagram | null) => void;
  setCode: (code: string) => void;
  setFormat: (format: DiagramFormat) => void;

  // Parse code to diagram
  parseCode: (code: string, format?: DiagramFormat) => void;
  generateCode: (format?: DiagramFormat) => string;
  convertFormat: (toFormat: DiagramFormat) => void;

  // Node operations
  addNode: (node: DiagramNode) => void;
  updateNode: (id: string, updates: Partial<DiagramNode>) => void;
  deleteNodes: (ids: string[]) => void;
  moveNode: (id: string, x: number, y: number) => void;

  // Edge operations
  addEdge: (edge: DiagramEdge) => void;
  updateEdge: (id: string, updates: Partial<DiagramEdge>) => void;
  deleteEdges: (ids: string[]) => void;

  // Selection
  selectNodes: (ids: string[]) => void;
  selectEdges: (ids: string[]) => void;
  clearSelection: () => void;
  toggleNodeSelection: (id: string) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  pushUndo: () => void;

  // Export
  exportDiagram: () => Diagram | null;
}

export const useDiagramStore = create<DiagramState>((set, get) => ({
  currentDiagram: null,
  selectedNodeIds: [],
  selectedEdgeIds: [],
  currentCode: '',
  currentFormat: 'plantuml',
  undoStack: [],
  redoStack: [],
  isDirty: false,

  setDiagram: (diagram) => {
    const format = diagram?.metadata.format || 'plantuml';
    const code = diagram?.metadata.rawCode || (diagram ? ConverterRegistry.generate(diagram, format) : '');
    set({
      currentDiagram: diagram,
      currentCode: code,
      currentFormat: format,
      selectedNodeIds: [],
      selectedEdgeIds: [],
      isDirty: false,
    });
  },

  setCode: (code) => {
    set({ currentCode: code, isDirty: true });
  },

  setFormat: (format) => {
    set({ currentFormat: format });
  },

  parseCode: (code, format) => {
    const state = get();
    const fmt = format || state.currentFormat;
    try {
      const diagram = ConverterRegistry.parse(code, fmt);
      diagram.metadata.rawCode = code;
      diagram.metadata.format = fmt;
      if (state.currentDiagram) {
        diagram.id = state.currentDiagram.id;
        diagram.name = state.currentDiagram.name;
      }
      set({
        currentDiagram: diagram,
        currentCode: code,
        currentFormat: fmt,
        isDirty: true,
      });
    } catch (e) {
      console.error('Failed to parse diagram code:', e);
    }
  },

  generateCode: (format) => {
    const state = get();
    if (!state.currentDiagram) return '';
    const fmt = format || state.currentFormat;
    return ConverterRegistry.generate(state.currentDiagram, fmt);
  },

  convertFormat: (toFormat) => {
    const state = get();
    if (!state.currentDiagram) return;
    const newCode = ConverterRegistry.generate(state.currentDiagram, toFormat);
    set({
      currentCode: newCode,
      currentFormat: toFormat,
      currentDiagram: {
        ...state.currentDiagram,
        metadata: { ...state.currentDiagram.metadata, rawCode: newCode, format: toFormat },
      },
      isDirty: true,
    });
  },

  addNode: (node) => {
    const state = get();
    if (!state.currentDiagram) return;
    get().pushUndo();
    const updated = {
      ...state.currentDiagram,
      nodes: [...state.currentDiagram.nodes, node],
    };
    const code = ConverterRegistry.generate(updated, state.currentFormat);
    set({
      currentDiagram: { ...updated, metadata: { ...updated.metadata, rawCode: code } },
      currentCode: code,
      isDirty: true,
    });
  },

  updateNode: (id, updates) => {
    const state = get();
    if (!state.currentDiagram) return;
    get().pushUndo();
    const updated = {
      ...state.currentDiagram,
      nodes: state.currentDiagram.nodes.map(n => n.id === id ? { ...n, ...updates } : n),
    };
    const code = ConverterRegistry.generate(updated, state.currentFormat);
    set({
      currentDiagram: { ...updated, metadata: { ...updated.metadata, rawCode: code } },
      currentCode: code,
      isDirty: true,
    });
  },

  deleteNodes: (ids) => {
    const state = get();
    if (!state.currentDiagram) return;
    get().pushUndo();
    const updated = {
      ...state.currentDiagram,
      nodes: state.currentDiagram.nodes.filter(n => !ids.includes(n.id)),
      edges: state.currentDiagram.edges.filter(e => !ids.includes(e.source) && !ids.includes(e.target)),
    };
    const code = ConverterRegistry.generate(updated, state.currentFormat);
    set({
      currentDiagram: { ...updated, metadata: { ...updated.metadata, rawCode: code } },
      currentCode: code,
      selectedNodeIds: [],
      isDirty: true,
    });
  },

  moveNode: (id, x, y) => {
    const state = get();
    if (!state.currentDiagram) return;
    set({
      currentDiagram: {
        ...state.currentDiagram,
        nodes: state.currentDiagram.nodes.map(n => n.id === id ? { ...n, position: { x, y } } : n),
      },
    });
  },

  addEdge: (edge) => {
    const state = get();
    if (!state.currentDiagram) return;
    get().pushUndo();
    const updated = {
      ...state.currentDiagram,
      edges: [...state.currentDiagram.edges, edge],
    };
    const code = ConverterRegistry.generate(updated, state.currentFormat);
    set({
      currentDiagram: { ...updated, metadata: { ...updated.metadata, rawCode: code } },
      currentCode: code,
      isDirty: true,
    });
  },

  updateEdge: (id, updates) => {
    const state = get();
    if (!state.currentDiagram) return;
    get().pushUndo();
    const updated = {
      ...state.currentDiagram,
      edges: state.currentDiagram.edges.map(e => e.id === id ? { ...e, ...updates } : e),
    };
    const code = ConverterRegistry.generate(updated, state.currentFormat);
    set({
      currentDiagram: { ...updated, metadata: { ...updated.metadata, rawCode: code } },
      currentCode: code,
      isDirty: true,
    });
  },

  deleteEdges: (ids) => {
    const state = get();
    if (!state.currentDiagram) return;
    get().pushUndo();
    const updated = {
      ...state.currentDiagram,
      edges: state.currentDiagram.edges.filter(e => !ids.includes(e.id)),
    };
    const code = ConverterRegistry.generate(updated, state.currentFormat);
    set({
      currentDiagram: { ...updated, metadata: { ...updated.metadata, rawCode: code } },
      currentCode: code,
      selectedEdgeIds: [],
      isDirty: true,
    });
  },

  selectNodes: (ids) => set({ selectedNodeIds: ids }),
  selectEdges: (ids) => set({ selectedEdgeIds: ids }),
  clearSelection: () => set({ selectedNodeIds: [], selectedEdgeIds: [] }),
  toggleNodeSelection: (id) => {
    const state = get();
    const isSelected = state.selectedNodeIds.includes(id);
    set({
      selectedNodeIds: isSelected
        ? state.selectedNodeIds.filter(nid => nid !== id)
        : [...state.selectedNodeIds, id],
    });
  },

  undo: () => {
    const state = get();
    if (state.undoStack.length === 0) return;
    const prev = state.undoStack[state.undoStack.length - 1];
    const code = prev.metadata.rawCode || ConverterRegistry.generate(prev, state.currentFormat);
    set({
      redoStack: state.currentDiagram ? [...state.redoStack, state.currentDiagram] : state.redoStack,
      undoStack: state.undoStack.slice(0, -1),
      currentDiagram: prev,
      currentCode: code,
    });
  },

  redo: () => {
    const state = get();
    if (state.redoStack.length === 0) return;
    const next = state.redoStack[state.redoStack.length - 1];
    const code = next.metadata.rawCode || ConverterRegistry.generate(next, state.currentFormat);
    set({
      undoStack: state.currentDiagram ? [...state.undoStack, state.currentDiagram] : state.undoStack,
      redoStack: state.redoStack.slice(0, -1),
      currentDiagram: next,
      currentCode: code,
    });
  },

  pushUndo: () => {
    const state = get();
    if (state.currentDiagram) {
      set({
        undoStack: [...state.undoStack.slice(-20), state.currentDiagram],
        redoStack: [],
      });
    }
  },

  exportDiagram: () => get().currentDiagram,
}));
