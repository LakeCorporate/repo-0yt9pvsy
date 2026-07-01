import { Diagram, DiagramNode, DiagramEdge, ClassMember, generateId, NodeStyle, EdgeStyle } from '../models/MetaModel';
import { DiagramType, NodeType, EdgeType } from '../models/DiagramTypes';

/** Parse Mermaid text into the internal meta-model */
export class MermaidParser {
  parse(text: string): Diagram {
    const diagramType = this.detectDiagramType(text);
    const now = new Date().toISOString();

    let nodes: DiagramNode[] = [];
    let edges: DiagramEdge[] = [];

    switch (diagramType) {
      case DiagramType.CLASS:
        ({ nodes, edges } = this.parseClassDiagram(text));
        break;
      case DiagramType.SEQUENCE:
        ({ nodes, edges } = this.parseSequenceDiagram(text));
        break;
      case DiagramType.FLOWCHART:
        ({ nodes, edges } = this.parseFlowchart(text));
        break;
      case DiagramType.STATE:
        ({ nodes, edges } = this.parseStateDiagram(text));
        break;
      case DiagramType.ER:
        ({ nodes, edges } = this.parseERDiagram(text));
        break;
      case DiagramType.GANTT:
        ({ nodes, edges } = this.parseGanttChart(text));
        break;
      case DiagramType.PIE:
        ({ nodes, edges } = this.parsePieChart(text));
        break;
      case DiagramType.MINDMAP:
        ({ nodes, edges } = this.parseMindmap(text));
        break;
      default:
        ({ nodes, edges } = this.parseFlowchart(text));
        break;
    }

    return {
      id: generateId(),
      name: `${diagramType} Diagram`,
      diagramType,
      nodes,
      edges,
      metadata: {
        title: `${diagramType} Diagram`,
        createdAt: now,
        updatedAt: now,
        format: 'mermaid',
        rawCode: text,
        theme: 'default',
      },
    };
  }

  private detectDiagramType(text: string): DiagramType {
    const firstLine = text.trim().split('\n')[0].trim().toLowerCase();
    if (firstLine.startsWith('classdiagram') || firstLine.startsWith('class')) return DiagramType.CLASS;
    if (firstLine.startsWith('sequencediagram') || firstLine.startsWith('sequence')) return DiagramType.SEQUENCE;
    if (firstLine.startsWith('graph') || firstLine.startsWith('flowchart')) return DiagramType.FLOWCHART;
    if (firstLine.startsWith('statediagram') || firstLine.startsWith('state')) return DiagramType.STATE;
    if (firstLine.startsWith('erdiagram') || firstLine.startsWith('er')) return DiagramType.ER;
    if (firstLine.startsWith('gantt')) return DiagramType.GANTT;
    if (firstLine.startsWith('pie')) return DiagramType.PIE;
    if (firstLine.startsWith('mindmap')) return DiagramType.MINDMAP;
    if (firstLine.startsWith('gitgraph')) return DiagramType.GIT_GRAPH;
    if (firstLine.startsWith('timeline')) return DiagramType.TIMELINE;
    return DiagramType.FLOWCHART;
  }

  private defaultNodeStyle(): NodeStyle {
    return { backgroundColor: '#FFFFFF', borderColor: '#333333', textColor: '#000000' };
  }

  private defaultEdgeStyle(): EdgeStyle {
    return { lineColor: '#333333', lineWidth: 1, lineStyle: 'solid' };
  }

  private parseClassDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();
    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('classDiagram') && !l.startsWith('%%'));

    let currentClass: string | null = null;
    const classMembers = new Map<string, { attributes: ClassMember[]; methods: ClassMember[] }>();

    for (const line of lines) {
      // Class definition: class ClassName
      const classDef = line.match(/^class\s+(\w+)\s*(?:\{)?/);
      if (classDef) {
        currentClass = classDef[1];
        if (!classMembers.has(currentClass)) {
          classMembers.set(currentClass, { attributes: [], methods: [] });
        }
        continue;
      }

      // Member inside class block
      if (currentClass && !line.startsWith('}')) {
        const memberMatch = line.match(/^([+\-#~])?\s*(\w+)\s*(?:\(([^)]*)\))?\s*(?::\s*(.+))?$/);
        if (memberMatch) {
          const visibility = (memberMatch[1] || '+') as '+' | '-' | '#' | '~';
          const name = memberMatch[2];
          const params = memberMatch[3];
          const type = memberMatch[4];

          const members = classMembers.get(currentClass)!;
          if (params !== undefined) {
            members.methods.push({ name, visibility, parameters: params, returnType: type });
          } else {
            members.attributes.push({ name, visibility, type });
          }
        }
        continue;
      }

      if (line === '}') {
        currentClass = null;
        continue;
      }

      // Relationships: A --|> B, A ..> B, etc.
      const relMatch = line.match(/(\w+)\s*(<?\.\.>?|<?\|--|--\|>?|<?\|\.\.>?|\.\.|-+>?|<-+|--\*|--o|\*--|o--)\s*(\w+)\s*(?::\s*(.+))?/);
      if (relMatch) {
        const left = relMatch[1];
        const arrow = relMatch[2];
        const right = relMatch[3];
        const label = relMatch[4]?.trim();

        for (const name of [left, right]) {
          if (!nodeMap.has(name)) {
            const id = generateId();
            nodeMap.set(name, id);
          }
        }

        edges.push({
          id: generateId(),
          source: nodeMap.get(left)!,
          target: nodeMap.get(right)!,
          type: this.arrowToEdgeType(arrow),
          label,
          style: this.defaultEdgeStyle(),
          properties: {},
        });
      }
    }

    // Create nodes from collected data
    for (const [name, id] of nodeMap) {
      const members = classMembers.get(name);
      nodes.push({
        id,
        type: NodeType.CLASS,
        label: name,
        position: { x: (nodes.length % 4) * 220, y: Math.floor(nodes.length / 4) * 200 },
        style: this.defaultNodeStyle(),
        properties: {},
        attributes: members?.attributes || [],
        methods: members?.methods || [],
      });
    }

    // Add any classes only defined in class blocks but not in relationships
    for (const [name, members] of classMembers) {
      if (!nodeMap.has(name)) {
        const id = generateId();
        nodes.push({
          id,
          type: NodeType.CLASS,
          label: name,
          position: { x: (nodes.length % 4) * 220, y: Math.floor(nodes.length / 4) * 200 },
          style: this.defaultNodeStyle(),
          properties: {},
          attributes: members.attributes,
          methods: members.methods,
        });
      }
    }

    return { nodes, edges };
  }

  private parseSequenceDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();
    let seq = 0;

    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('sequenceDiagram') && !l.startsWith('%%'));

    for (const line of lines) {
      // Participant definition
      const partMatch = line.match(/^(?:participant|actor)\s+(\w+)(?:\s+as\s+(.+))?/i);
      if (partMatch) {
        const alias = partMatch[1];
        const label = partMatch[2] || alias;
        if (!nodeMap.has(alias)) {
          const id = generateId();
          nodeMap.set(alias, id);
          nodes.push({
            id,
            type: line.toLowerCase().startsWith('actor') ? NodeType.ACTOR : NodeType.PARTICIPANT,
            label,
            position: { x: nodes.length * 200, y: 0 },
            style: this.defaultNodeStyle(),
            properties: { alias },
          });
        }
        continue;
      }

      // Message: A->>B: text
      const msgMatch = line.match(/(\w+)\s*(->>|-->>|->>|-->|->|--\)|--x)\s*(\w+)\s*:\s*(.+)/i);
      if (msgMatch) {
        const from = msgMatch[1];
        const arrow = msgMatch[2];
        const to = msgMatch[3];
        const label = msgMatch[4].trim();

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
              properties: { alias: name },
            });
          }
        }

        let edgeType = EdgeType.MESSAGE;
        if (arrow.includes('--')) edgeType = EdgeType.RETURN_MESSAGE;
        if (arrow.includes('>>')) edgeType = EdgeType.ASYNC_MESSAGE;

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
    }

    return { nodes, edges };
  }

  private parseFlowchart(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.match(/^(graph|flowchart)\s/i) && !l.startsWith('%%'));

    for (const line of lines) {
      // Node definitions and connections: A[Label] --> B{Decision}
      const connMatch = line.match(/(\w+)(?:\[([^\]]*)\]|\{([^}]*)\}|\(\(([^)]*)\)\)|\(([^)]*)\))?\s*(-->|---|-\.->|-\.-|==>|===|-->\|([^|]*)\|)\s*(\w+)(?:\[([^\]]*)\]|\{([^}]*)\}|\(\(([^)]*)\)\)|\(([^)]*)\))?/);

      if (connMatch) {
        const leftId = connMatch[1];
        const leftLabel = connMatch[2] || connMatch[3] || connMatch[4] || connMatch[5] || leftId;
        const arrow = connMatch[6];
        const edgeLabel = connMatch[7];
        const rightId = connMatch[8];
        const rightLabel = connMatch[9] || connMatch[10] || connMatch[11] || connMatch[12] || rightId;

        for (const [nodeAlias, label, shape] of [
          [leftId, leftLabel, connMatch[3] ? 'diamond' : connMatch[4] ? 'circle' : connMatch[5] ? 'stadium' : 'rectangle'],
          [rightId, rightLabel, connMatch[10] ? 'diamond' : connMatch[11] ? 'circle' : connMatch[12] ? 'stadium' : 'rectangle'],
        ] as [string, string, string][]) {
          if (!nodeMap.has(nodeAlias)) {
            const id = generateId();
            nodeMap.set(nodeAlias, id);
            const type = shape === 'diamond' ? NodeType.DECISION : shape === 'circle' ? NodeType.DATABASE : NodeType.GENERIC;
            nodes.push({
              id, type, label,
              position: { x: (nodes.length % 4) * 200, y: Math.floor(nodes.length / 4) * 150 },
              style: { ...this.defaultNodeStyle(), shape },
              properties: { alias: nodeAlias },
            });
          }
        }

        let edgeType = EdgeType.FLOW;
        if (arrow.includes('-.')) edgeType = EdgeType.DOTTED;
        if (arrow.includes('==')) edgeType = EdgeType.BOLD;

        edges.push({
          id: generateId(),
          source: nodeMap.get(leftId)!,
          target: nodeMap.get(rightId)!,
          type: edgeType,
          label: edgeLabel,
          style: this.defaultEdgeStyle(),
          properties: {},
        });
        continue;
      }

      // Standalone node definition
      const nodeDef = line.match(/^(\w+)(?:\[([^\]]*)\]|\{([^}]*)\}|\(\(([^)]*)\)\)|\(([^)]*)\))/);
      if (nodeDef) {
        const alias = nodeDef[1];
        const label = nodeDef[2] || nodeDef[3] || nodeDef[4] || nodeDef[5] || alias;
        if (!nodeMap.has(alias)) {
          const id = generateId();
          nodeMap.set(alias, id);
          nodes.push({
            id,
            type: nodeDef[3] ? NodeType.DECISION : NodeType.GENERIC,
            label,
            position: { x: (nodes.length % 4) * 200, y: Math.floor(nodes.length / 4) * 150 },
            style: this.defaultNodeStyle(),
            properties: { alias },
          });
        }
      }
    }

    return { nodes, edges };
  }

  private parseStateDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.match(/^stateDiagram/) && !l.startsWith('%%'));

    for (const line of lines) {
      const transMatch = line.match(/(\[?\*?\]?\w*)\s*(-->)\s*(\[?\*?\]?\w*)\s*(?::\s*(.+))?/);
      if (transMatch) {
        const from = transMatch[1];
        const to = transMatch[3];
        const label = transMatch[4]?.trim();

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

        const sourceId = from === '[*]' ? (() => {
          const id = generateId();
          nodes.push({ id, type: NodeType.START, label: 'Start', position: { x: 0, y: 0 }, style: this.defaultNodeStyle(), properties: {} });
          return id;
        })() : nodeMap.get(from)!;

        const targetId = to === '[*]' ? (() => {
          const id = generateId();
          nodes.push({ id, type: NodeType.END, label: 'End', position: { x: 400, y: 400 }, style: this.defaultNodeStyle(), properties: {} });
          return id;
        })() : nodeMap.get(to)!;

        edges.push({
          id: generateId(), source: sourceId, target: targetId,
          type: EdgeType.TRANSITION, label, style: this.defaultEdgeStyle(), properties: {},
        });
      }
    }

    return { nodes, edges };
  }

  private parseERDiagram(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const nodeMap = new Map<string, string>();

    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('erDiagram') && !l.startsWith('%%'));

    for (const line of lines) {
      const relMatch = line.match(/(\w+)\s*(\|\|--|o\|--|}\|--|}\{--|\|\|\.\.|\|o--|o\{--)\s*(\|\||\|o|o\||o\{|\{o|\}\|)\s*(\w+)\s*:\s*"?(.+?)"?$/);
      if (relMatch) {
        const left = relMatch[1];
        const right = relMatch[4];
        const label = relMatch[5];

        for (const name of [left, right]) {
          if (!nodeMap.has(name)) {
            const id = generateId();
            nodeMap.set(name, id);
            nodes.push({
              id, type: NodeType.ENTITY, label: name,
              position: { x: (nodes.length % 3) * 250, y: Math.floor(nodes.length / 3) * 200 },
              style: this.defaultNodeStyle(), properties: {},
            });
          }
        }

        edges.push({
          id: generateId(),
          source: nodeMap.get(left)!,
          target: nodeMap.get(right)!,
          type: EdgeType.ONE_TO_MANY,
          label,
          style: this.defaultEdgeStyle(),
          properties: {},
        });
      }
    }

    return { nodes, edges };
  }

  private parseGanttChart(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('gantt') && !l.startsWith('%%'));

    for (const line of lines) {
      if (line.startsWith('title') || line.startsWith('dateFormat') || line.startsWith('section')) continue;
      const taskMatch = line.match(/(.+?)\s*:\s*(.+)/);
      if (taskMatch) {
        nodes.push({
          id: generateId(), type: NodeType.ACTIVITY, label: taskMatch[1],
          position: { x: 0, y: nodes.length * 40 },
          style: this.defaultNodeStyle(),
          properties: { taskSpec: taskMatch[2] },
        });
      }
    }

    return { nodes, edges: [] };
  }

  private parsePieChart(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const lines = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('pie') && !l.startsWith('%%'));

    for (const line of lines) {
      const sliceMatch = line.match(/"(.+?)"\s*:\s*(\d+(?:\.\d+)?)/);
      if (sliceMatch) {
        nodes.push({
          id: generateId(), type: NodeType.GENERIC, label: sliceMatch[1],
          position: { x: 0, y: 0 },
          style: this.defaultNodeStyle(),
          properties: { value: parseFloat(sliceMatch[2]) },
        });
      }
    }

    return { nodes, edges: [] };
  }

  private parseMindmap(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    const lines = text.split('\n').filter(l => !l.trim().startsWith('mindmap') && !l.trim().startsWith('%%'));
    const stack: string[] = [];

    for (const line of lines) {
      const indent = line.search(/\S/);
      if (indent < 0) continue;
      const label = line.trim().replace(/^[\s\t]*/, '');
      if (!label) continue;

      const depth = Math.floor(indent / 2) + 1;
      const id = generateId();

      nodes.push({
        id, type: NodeType.GENERIC, label,
        position: { x: depth * 200, y: nodes.length * 60 },
        style: this.defaultNodeStyle(),
        properties: { depth },
      });

      stack[depth - 1] = id;
      if (depth > 1 && stack[depth - 2]) {
        edges.push({
          id: generateId(), source: stack[depth - 2], target: id,
          type: EdgeType.LINK, style: this.defaultEdgeStyle(), properties: {},
        });
      }
    }

    return { nodes, edges };
  }

  private arrowToEdgeType(arrow: string): EdgeType {
    if (arrow.includes('<|--') || arrow.includes('--|>')) return EdgeType.INHERITANCE;
    if (arrow.includes('<|..') || arrow.includes('..|>')) return EdgeType.IMPLEMENTATION;
    if (arrow.includes('*--') || arrow.includes('--*')) return EdgeType.COMPOSITION;
    if (arrow.includes('o--') || arrow.includes('--o')) return EdgeType.AGGREGATION;
    if (arrow.includes('..')) return EdgeType.DEPENDENCY;
    if (arrow.includes('-->')) return EdgeType.DIRECTED_ASSOCIATION;
    return EdgeType.ASSOCIATION;
  }
}
