import { DiagramType, DiagramFormat, NodeType, EdgeType } from './DiagramTypes';

/** Style properties for a node */
export interface NodeStyle {
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  fontSize?: number;
  shape?: string;
  icon?: string;
  opacity?: number;
}

/** Style properties for an edge */
export interface EdgeStyle {
  lineColor?: string;
  lineWidth?: number;
  lineStyle?: 'solid' | 'dashed' | 'dotted';
  sourceArrow?: 'none' | 'arrow' | 'diamond' | 'circle' | 'triangle';
  targetArrow?: 'none' | 'arrow' | 'diamond' | 'circle' | 'triangle';
  labelColor?: string;
  labelFontSize?: number;
}

/** Position in 2D space */
export interface Position {
  x: number;
  y: number;
}

/** Size dimensions */
export interface Size {
  width: number;
  height: number;
}

/** Class member (method or attribute) */
export interface ClassMember {
  name: string;
  type?: string;
  visibility: '+' | '-' | '#' | '~';
  isStatic?: boolean;
  isAbstract?: boolean;
  parameters?: string;
  returnType?: string;
}

/** A node element in any diagram */
export interface DiagramNode {
  id: string;
  type: NodeType;
  label: string;
  description?: string;
  position: Position;
  size?: Size;
  style: NodeStyle;
  properties: Record<string, unknown>;
  attributes?: ClassMember[];
  methods?: ClassMember[];
  stereotype?: string;
  children?: string[];
  parentId?: string;
}

/** A connection between two nodes */
export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label?: string;
  description?: string;
  style: EdgeStyle;
  properties: Record<string, unknown>;
  sourceLabel?: string;
  targetLabel?: string;
  multiplicity?: { source?: string; target?: string };
  sequence?: number;
}

/** Diagram layout direction */
export type LayoutDirection = 'TB' | 'BT' | 'LR' | 'RL';

/** Metadata about the diagram */
export interface DiagramMetadata {
  title?: string;
  description?: string;
  author?: string;
  version?: string;
  createdAt: string;
  updatedAt: string;
  direction?: LayoutDirection;
  theme?: string;
  skinParams?: Record<string, string>;
  rawCode?: string;
  format?: DiagramFormat;
}

/** Complete diagram with all elements */
export interface Diagram {
  id: string;
  name: string;
  diagramType: DiagramType;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  metadata: DiagramMetadata;
}

/** A resource containing multiple diagrams */
export interface Resource {
  id: string;
  name: string;
  description?: string;
  diagrams: Diagram[];
  documents: DocumentTemplate[];
  createdAt: string;
  updatedAt: string;
}

/** A project containing multiple resources */
export interface Project {
  id: string;
  name: string;
  description?: string;
  resources: Resource[];
  createdAt: string;
  updatedAt: string;
  settings?: ProjectSettings;
}

/** Project-level settings */
export interface ProjectSettings {
  defaultFormat: DiagramFormat;
  defaultTheme: string;
  defaultLanguage: string;
  aiProvider?: string;
  aiModel?: string;
  aiApiKey?: string;
}

/** Document template for AI generation */
export interface DocumentTemplate {
  id: string;
  name: string;
  description?: string;
  content: string;
  variables: TemplateVariable[];
  outputFormat: 'markdown' | 'html' | 'text';
  createdAt: string;
  updatedAt: string;
}

/** Variable placeholder in a template */
export interface TemplateVariable {
  name: string;
  description: string;
  type: 'text' | 'diagram' | 'list' | 'code';
  defaultValue?: string;
  required: boolean;
}

/** Chat message in AI conversation */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  diagramCode?: string;
  diagramFormat?: DiagramFormat;
  diagramType?: DiagramType;
}

/** Helper to create a new empty diagram */
export function createEmptyDiagram(name: string, type: DiagramType, format: DiagramFormat = 'plantuml'): Diagram {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    name,
    diagramType: type,
    nodes: [],
    edges: [],
    metadata: {
      title: name,
      createdAt: now,
      updatedAt: now,
      format,
      theme: 'default',
    },
  };
}

/** Helper to create a new project */
export function createEmptyProject(name: string): Project {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    name,
    description: '',
    resources: [],
    createdAt: now,
    updatedAt: now,
    settings: {
      defaultFormat: 'plantuml',
      defaultTheme: 'default',
      defaultLanguage: 'typescript',
    },
  };
}

/** Helper to create a new resource */
export function createEmptyResource(name: string): Resource {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    name,
    description: '',
    diagrams: [],
    documents: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** Simple ID generator */
let idCounter = 0;
export function generateId(): string {
  idCounter++;
  return `${Date.now()}-${idCounter}-${Math.random().toString(36).substring(2, 9)}`;
}
