import { Diagram, DiagramNode, DiagramEdge, DiagramMetadata, ClassMember, NodeStyle, EdgeStyle, generateId } from '../models/MetaModel';
import { DiagramType, NodeType, EdgeType } from '../models/DiagramTypes';

/** Parse PlantUML text into the internal meta-model */
export class PlantUMLParser {
  parse(text: string): Diagram {
    const diagramType = this.detectDiagramType(text);
    const metadata = this.parseMetadata(text, diagramType);
    metadata.rawCode = text;
    metadata.format = 'plantuml';

    let nodes: DiagramNode[] = [];
    let edges: DiagramEdge[] = [];

    switch (diagramType) {
      case DiagramType.CLASS:
        ({ nodes, edges } = this.parseClassDiagram(text));
        break;
      case DiagramType.SEQUENCE:
        ({ nodes, edges } = this.parseSequenceDiagram(text));
        break;
      case DiagramType.USECASE:
        ({ nodes, edges } = this.parseUseCaseDiagram(text));
        break;
      case DiagramType.ACTIVITY:
        ({ nodes, edges } = this.parseActivityDiagram(text));
        break;
      case DiagramType.STATE:
        ({ nodes, edges } = this.parseStateDiagram(text));
        break;
      case DiagramType.COMPONENT:
        ({ nodes, edges } = this.parseComponentDiagram(text));
        break;
      case DiagramType.ER:
        ({ nodes, edges } = this.parseERDiagram(text));
        break;
      case DiagramType.MINDMAP:
        ({ nodes, edges } = this.parseMindmapDiagram(text));
        break;
      default:
        ({ nodes, edges } = this.parseGenericDiagram(text));
        break;
    }

    return {
      id: generateId(),
      name: metadata.title || 'Untitled',
      diagramType,
      nodes,
      edges,
      metadata,
    };
  }

  private detectDiagramType(text: string): DiagramType {
    const lower = text.toLowerCase();
    if (lower.includes('@startclass') || /\bclass\s+\w+/.test(text)) return DiagramType.CLASS;
    if (lower.includes('@startsequence') || /\bparticipant\s+/i.test(text) || /->|-->|<-|<--/.test(text) && /:\s/.test(text)) return DiagramType.SEQUENCE;
    if (lower.includes('@startusecase') || /\busecase\s+/i.test(text) || /\bactor\s+/i.test(text)) return DiagramType.USECASE;
    if (lower.includes('@startactivity') || lower.includes(':action;') || /\bif\s*\(/.test(text) && lower.includes('@startuml')) return DiagramType.ACTIVITY;
    if (lower.includes('@startstate') || /\bstate\s+/i.test(text) && /\[\\*\]/.test(text)) return DiagramType.STATE;
    if (lower.includes('component') || lower.includes('interface') && lower.includes('package')) return DiagramType.COMPONENT;
    if (lower.includes('@startmindmap')) return DiagramType.MINDMAP;
    if (lower.includes('entity') && (lower.includes('||') || lower.includes('}|') || lower.includes('|{'))) return DiagramType.ER;
    if (lower.includes('@startgantt')) return DiagramType.GANTT;
    return DiagramType.CLASS;
  }

  private parseMetadata(text: string, type: DiagramType): DiagramMetadata {
    const now = new Date().toISOString();
    const titleMatch = text.match(/title\s+(.+)/i);
    const skinParams: Record<string, string> = {};
    const skinParamRegex = /skinparam\s+(\w+)\s+(.+)/gi;
    let m;
    while ((m = skinParamRegex.exec(text)) !== null) {
      skinParams[m[1]] = m[2];
    }

    return {
      title: titleMatch ? titleMatch[1].trim() : `${type} Diagram`,
      createdAt: now,
      updatedAt: now,
      theme: 'default',
      skinParams,
      format: 'plantuml',
    };
  }

  private defaultNodeStyle(): NodeStyle {
    return { backgroundColor: '#FFFFFF', borderColor: '#333333', textColor: '#000000', borderWidth: 1 };
  }

  private defaultEdgeStyle(): EdgeStyle {
    return { lineColor: '#333333', lineWidth: 1, lineStyle: 'solid' };
  }

  private parseClassDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();
    let yPos = 0;

    // Parse class definitions
    const classRegex = /(?:(abstract)\s+)?class\s+"?(\w+)"?\s*(?:<<\s*(.+?)\s*>>)?\s*\{([^}]*)\}/gs;
    let match;
    while ((match = classRegex.exec(text)) !== null) {
      const isAbstract = !!match[1];
      const className = match[2];
      const stereotype = match[3];
      const body = match[4];

      const { attributes, methods } = this.parseClassBody(body);
      const nodeId = generateId();
      nodeMap.set(className, nodeId);

      nodes.push({
        id: nodeId,
        type: isAbstract ? NodeType.ABSTRACT_CLASS : NodeType.CLASS,
        label: className,
        position: { x: (nodes.length % 4) * 220, y: yPos },
        style: this.defaultNodeStyle(),
        properties: {},
        attributes,
        methods,
        stereotype,
      });
      if (nodes.length % 4 === 0) yPos += 200;
    }

    // Parse interface definitions
    const interfaceRegex = /interface\s+"?(\w+)"?\s*(?:<<\s*(.+?)\s*>>)?\s*\{([^}]*)\}/gs;
    while ((match = interfaceRegex.exec(text)) !== null) {
      const name = match[1];
      const stereotype = match[2];
      const body = match[3];
      const { attributes, methods } = this.parseClassBody(body);
      const nodeId = generateId();
      nodeMap.set(name, nodeId);

      nodes.push({
        id: nodeId,
        type: NodeType.INTERFACE,
        label: name,
        position: { x: (nodes.length % 4) * 220, y: yPos },
        style: this.defaultNodeStyle(),
        properties: {},
        attributes,
        methods,
        stereotype,
      });
      if (nodes.length % 4 === 0) yPos += 200;
    }

    // Parse enum definitions
    const enumRegex = /enum\s+"?(\w+)"?\s*\{([^}]*)\}/gs;
    while ((match = enumRegex.exec(text)) !== null) {
      const name = match[1];
      const body = match[2];
      const nodeId = generateId();
      nodeMap.set(name, nodeId);
      const values = body.split('\n').map(l => l.trim()).filter(l => l.length > 0);

      nodes.push({
        id: nodeId,
        type: NodeType.ENUM,
        label: name,
        position: { x: (nodes.length % 4) * 220, y: yPos },
        style: this.defaultNodeStyle(),
        properties: { values },
        attributes: values.map(v => ({ name: v, visibility: '+' as const })),
        methods: [],
      });
      if (nodes.length % 4 === 0) yPos += 200;
    }

    // Parse simple class references (not in braces)
    const simpleClassRegex = /^class\s+"?(\w+)"?\s*$/gm;
    while ((match = simpleClassRegex.exec(text)) !== null) {
      const name = match[1];
      if (!nodeMap.has(name)) {
        const nodeId = generateId();
        nodeMap.set(name, nodeId);
        nodes.push({
          id: nodeId,
          type: NodeType.CLASS,
          label: name,
          position: { x: (nodes.length % 4) * 220, y: yPos },
          style: this.defaultNodeStyle(),
          properties: {},
        });
        if (nodes.length % 4 === 0) yPos += 200;
      }
    }

    // Parse relationships
    const relRegex = /(\w+)\s*(<?\.\.>?|<?\|--|--\|>?|<?\|\.\.>?|\.\.|--|\*--|o--|<--\*|<--o|--\*|--o|<--|-->)\s*(\w+)\s*(?::\s*(.+))?/g;
    while ((match = relRegex.exec(text)) !== null) {
      const left = match[1];
      const arrow = match[2];
      const right = match[3];
      const label = match[4]?.trim();

      // Ensure nodes exist
      if (!nodeMap.has(left)) {
        const id = generateId();
        nodeMap.set(left, id);
        nodes.push({
          id, type: NodeType.CLASS, label: left,
          position: { x: (nodes.length % 4) * 220, y: yPos },
          style: this.defaultNodeStyle(), properties: {},
        });
        if (nodes.length % 4 === 0) yPos += 200;
      }
      if (!nodeMap.has(right)) {
        const id = generateId();
        nodeMap.set(right, id);
        nodes.push({
          id, type: NodeType.CLASS, label: right,
          position: { x: (nodes.length % 4) * 220, y: yPos },
          style: this.defaultNodeStyle(), properties: {},
        });
        if (nodes.length % 4 === 0) yPos += 200;
      }

      const edgeType = this.parseArrowToEdgeType(arrow);
      edges.push({
        id: generateId(),
        source: nodeMap.get(left)!,
        target: nodeMap.get(right)!,
        type: edgeType,
        label,
        style: this.defaultEdgeStyle(),
        properties: {},
      });
    }

    return { nodes, edges };
  }

  private parseClassBody(body: string): { attributes: ClassMember[]; methods: ClassMember[] } {
    const attributes: ClassMember[] = [];
    const methods: ClassMember[] = [];
    const lines = body.split('\n').map(l => l.trim()).filter(l => l.length > 0 && l !== '--' && l !== '==');

    for (const line of lines) {
      const visibility = this.parseVisibility(line);
      const cleanLine = line.replace(/^[+\-#~]\s*/, '');

      if (cleanLine.includes('(')) {
        const nameMatch = cleanLine.match(/^(\w+)\s*\(([^)]*)\)\s*(?::\s*(.+))?/);
        if (nameMatch) {
          methods.push({
            name: nameMatch[1],
            visibility,
            parameters: nameMatch[2],
            returnType: nameMatch[3],
          });
        }
      } else {
        const attrMatch = cleanLine.match(/^(\w+)\s*(?::\s*(.+))?/);
        if (attrMatch) {
          attributes.push({
            name: attrMatch[1],
            type: attrMatch[2],
            visibility,
          });
        }
      }
    }

    return { attributes, methods };
  }

  private parseVisibility(line: string): '+' | '-' | '#' | '~' {
    if (line.startsWith('+')) return '+';
    if (line.startsWith('-')) return '-';
    if (line.startsWith('#')) return '#';
    if (line.startsWith('~')) return '~';
    return '+';
  }

  private parseArrowToEdgeType(arrow: string): EdgeType {
    if (arrow.includes('<|--') || arrow.includes('--|>')) return EdgeType.INHERITANCE;
    if (arrow.includes('<|..') || arrow.includes('..|>')) return EdgeType.IMPLEMENTATION;
    if (arrow.includes('*--') || arrow.includes('--*')) return EdgeType.COMPOSITION;
    if (arrow.includes('o--') || arrow.includes('--o')) return EdgeType.AGGREGATION;
    if (arrow.includes('..')) return EdgeType.DEPENDENCY;
    if (arrow.includes('-->') || arrow.includes('<--')) return EdgeType.DIRECTED_ASSOCIATION;
    return EdgeType.ASSOCIATION;
  }

  private parseSequenceDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();
    let seq = 0;

    // Parse participants
    const participantRegex = /(?:participant|actor)\s+"?([^"]+)"?\s*(?:as\s+(\w+))?/gi;
    let match;
    while ((match = participantRegex.exec(text)) !== null) {
      const label = match[1];
      const alias = match[2] || label;
      if (!nodeMap.has(alias)) {
        const id = generateId();
        nodeMap.set(alias, id);
        nodes.push({
          id,
          type: match[0].toLowerCase().startsWith('actor') ? NodeType.ACTOR : NodeType.PARTICIPANT,
          label,
          position: { x: nodes.length * 200, y: 0 },
          style: this.defaultNodeStyle(),
          properties: { alias },
        });
      }
    }

    // Parse messages
    const msgRegex = /(\w+)\s*(<?-+>?|<?\.+>?)\s*(\w+)\s*:\s*(.+)/g;
    while ((match = msgRegex.exec(text)) !== null) {
      const from = match[1];
      const arrow = match[2];
      const to = match[3];
      const label = match[4].trim();

      for (const name of [from, to]) {
        if (!nodeMap.has(name)) {
          const id = generateId();
          nodeMap.set(name, id);
          nodes.push({
            id,
            type: NodeType.PARTICIPANT,
            label: name,
            position: { x: nodes.length * 200, y: 0 },
            style: this.defaultNodeStyle(),
            properties: {},
          });
        }
      }

      let edgeType = EdgeType.MESSAGE;
      if (arrow.includes('..') || arrow.includes('-->')) edgeType = EdgeType.RETURN_MESSAGE;
      if (arrow.startsWith('->>')) edgeType = EdgeType.ASYNC_MESSAGE;

      edges.push({
        id: generateId(),
        source: nodeMap.get(from)!,
        target: nodeMap.get(to)!,
        type: edgeType,
        label,
        style: this.defaultEdgeStyle(),
        properties: {},
        sequence: seq++,
      });
    }

    return { nodes, edges };
  }

  private parseUseCaseDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const actorRegex = /actor\s+"?([^"\n]+)"?\s*(?:as\s+(\w+))?/gi;
    let match;
    while ((match = actorRegex.exec(text)) !== null) {
      const label = match[1];
      const alias = match[2] || label.replace(/\s+/g, '_');
      const id = generateId();
      nodeMap.set(alias, id);
      nodeMap.set(label, id);
      nodes.push({
        id, type: NodeType.ACTOR, label,
        position: { x: 0, y: nodes.length * 100 },
        style: this.defaultNodeStyle(), properties: {},
      });
    }

    const ucRegex = /usecase\s+"?([^"\n]+)"?\s*(?:as\s+(\w+))?/gi;
    while ((match = ucRegex.exec(text)) !== null) {
      const label = match[1];
      const alias = match[2] || label.replace(/\s+/g, '_');
      const id = generateId();
      nodeMap.set(alias, id);
      nodeMap.set(label, id);
      nodes.push({
        id, type: NodeType.USECASE, label,
        position: { x: 300, y: nodes.length * 100 },
        style: this.defaultNodeStyle(), properties: {},
      });
    }

    // Parse connections
    const connRegex = /(\w+)\s*(--|\.\.|-+>|\.+>)\s*(\w+)/g;
    while ((match = connRegex.exec(text)) !== null) {
      const left = match[1];
      const right = match[3];
      if (nodeMap.has(left) && nodeMap.has(right)) {
        edges.push({
          id: generateId(),
          source: nodeMap.get(left)!,
          target: nodeMap.get(right)!,
          type: EdgeType.ASSOCIATION,
          style: this.defaultEdgeStyle(),
          properties: {},
        });
      }
    }

    return { nodes, edges };
  }

  private parseActivityDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('@') && !l.startsWith('title'));
    let lastNodeId: string | null = null;
    let yPos = 0;

    for (const line of lines) {
      if (line.startsWith(':') && line.endsWith(';')) {
        const label = line.slice(1, -1);
        const id = generateId();
        nodes.push({
          id, type: NodeType.ACTIVITY, label,
          position: { x: 200, y: yPos },
          style: this.defaultNodeStyle(), properties: {},
        });
        if (lastNodeId) {
          edges.push({
            id: generateId(), source: lastNodeId, target: id,
            type: EdgeType.FLOW, style: this.defaultEdgeStyle(), properties: {},
          });
        }
        lastNodeId = id;
        yPos += 80;
      }
    }

    return { nodes, edges };
  }

  private parseStateDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const stateRegex = /state\s+"?([^"\n{]+)"?\s*(?:as\s+(\w+))?/gi;
    let match;
    while ((match = stateRegex.exec(text)) !== null) {
      const label = match[1].trim();
      const alias = match[2] || label.replace(/\s+/g, '_');
      const id = generateId();
      nodeMap.set(alias, id);
      nodeMap.set(label, id);
      nodes.push({
        id, type: NodeType.STATE, label,
        position: { x: (nodes.length % 3) * 200, y: Math.floor(nodes.length / 3) * 150 },
        style: this.defaultNodeStyle(), properties: {},
      });
    }

    const transRegex = /(\[?\*?\]?\w*)\s*(-->|->)\s*(\[?\*?\]?\w*)\s*(?::\s*(.+))?/g;
    while ((match = transRegex.exec(text)) !== null) {
      const from = match[1];
      const to = match[3];
      const label = match[4]?.trim();

      for (const name of [from, to]) {
        if (name && !nodeMap.has(name) && name !== '[*]') {
          const id = generateId();
          nodeMap.set(name, id);
          nodes.push({
            id, type: NodeType.STATE, label: name,
            position: { x: (nodes.length % 3) * 200, y: Math.floor(nodes.length / 3) * 150 },
            style: this.defaultNodeStyle(), properties: {},
          });
        }
      }

      if (from === '[*]') {
        const startId = generateId();
        nodeMap.set('[*]_start', startId);
        nodes.push({
          id: startId, type: NodeType.START, label: 'Start',
          position: { x: 0, y: 0 },
          style: this.defaultNodeStyle(), properties: {},
        });
        if (nodeMap.has(to)) {
          edges.push({
            id: generateId(), source: startId, target: nodeMap.get(to)!,
            type: EdgeType.TRANSITION, label, style: this.defaultEdgeStyle(), properties: {},
          });
        }
      } else if (to === '[*]') {
        const endId = generateId();
        nodes.push({
          id: endId, type: NodeType.END, label: 'End',
          position: { x: 400, y: 400 },
          style: this.defaultNodeStyle(), properties: {},
        });
        if (nodeMap.has(from)) {
          edges.push({
            id: generateId(), source: nodeMap.get(from)!, target: endId,
            type: EdgeType.TRANSITION, label, style: this.defaultEdgeStyle(), properties: {},
          });
        }
      } else if (nodeMap.has(from) && nodeMap.has(to)) {
        edges.push({
          id: generateId(), source: nodeMap.get(from)!, target: nodeMap.get(to)!,
          type: EdgeType.TRANSITION, label, style: this.defaultEdgeStyle(), properties: {},
        });
      }
    }

    return { nodes, edges };
  }

  private parseComponentDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const compRegex = /(?:component|database|cloud|folder|node|package|queue|stack|storage)\s+"?([^"\n]+)"?\s*(?:as\s+(\w+))?/gi;
    let match;
    while ((match = compRegex.exec(text)) !== null) {
      const keyword = match[0].split(/\s/)[0].toLowerCase();
      const label = match[1];
      const alias = match[2] || label.replace(/\s+/g, '_');
      const id = generateId();
      const typeMap: Record<string, NodeType> = {
        component: NodeType.COMPONENT, database: NodeType.DATABASE,
        cloud: NodeType.CLOUD, folder: NodeType.FOLDER, node: NodeType.NODE,
        package: NodeType.PACKAGE, queue: NodeType.QUEUE, stack: NodeType.STACK,
        storage: NodeType.STORAGE,
      };
      nodeMap.set(alias, id);
      nodes.push({
        id, type: typeMap[keyword] || NodeType.COMPONENT, label,
        position: { x: (nodes.length % 3) * 220, y: Math.floor(nodes.length / 3) * 150 },
        style: this.defaultNodeStyle(), properties: {},
      });
    }

    return { nodes, edges };
  }

  private parseERDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const entityRegex = /entity\s+"?([^"\n{]+)"?\s*(?:as\s+(\w+))?\s*\{([^}]*)\}/gs;
    let match;
    while ((match = entityRegex.exec(text)) !== null) {
      const label = match[1].trim();
      const alias = match[2] || label;
      const body = match[3];
      const id = generateId();
      nodeMap.set(alias, id);

      const attributes: ClassMember[] = body.split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0 && l !== '--')
        .map(l => {
          const parts = l.split(/\s*:\s*/);
          return { name: parts[0].replace(/^\*/, ''), type: parts[1], visibility: '+' as const };
        });

      nodes.push({
        id, type: NodeType.ENTITY, label,
        position: { x: (nodes.length % 3) * 250, y: Math.floor(nodes.length / 3) * 200 },
        style: this.defaultNodeStyle(), properties: {}, attributes,
      });
    }

    return { nodes, edges };
  }

  private parseMindmapDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const lines = text.split('\n').filter(l => !l.startsWith('@'));
    const stack: string[] = [];

    for (const line of lines) {
      const depthMatch = line.match(/^(\*+|\++|-+)\s*(.*)/);
      if (depthMatch) {
        const depth = depthMatch[1].length;
        const label = depthMatch[2].replace(/[\[\]]/g, '').trim();
        if (!label) continue;

        const id = generateId();
        nodes.push({
          id, type: NodeType.GENERIC, label,
          position: { x: depth * 200, y: nodes.length * 60 },
          style: this.defaultNodeStyle(), properties: { depth },
        });

        stack[depth - 1] = id;
        if (depth > 1 && stack[depth - 2]) {
          edges.push({
            id: generateId(), source: stack[depth - 2], target: id,
            type: EdgeType.LINK, style: this.defaultEdgeStyle(), properties: {},
          });
        }
      }
    }

    return { nodes, edges };
  }

  private parseGenericDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];

    // Fallback: try to extract any named elements
    const elementRegex = /(?:class|component|actor|state|entity|participant|node|database)\s+"?(\w+)"?/gi;
    let match;
    while ((match = elementRegex.exec(text)) !== null) {
      const label = match[1];
      nodes.push({
        id: generateId(), type: NodeType.GENERIC, label,
        position: { x: (nodes.length % 4) * 200, y: Math.floor(nodes.length / 4) * 150 },
        style: this.defaultNodeStyle(), properties: {},
      });
    }

    return { nodes, edges };
  }
}
