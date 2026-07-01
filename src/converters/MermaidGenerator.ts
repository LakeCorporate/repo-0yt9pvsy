import { Diagram, DiagramNode } from '../models/MetaModel';
import { DiagramType, NodeType, EdgeType } from '../models/DiagramTypes';

/** Generate Mermaid text from the internal meta-model */
export class MermaidGenerator {
  generate(diagram: Diagram): string {
    switch (diagram.diagramType) {
      case DiagramType.CLASS: return this.generateClassDiagram(diagram);
      case DiagramType.SEQUENCE: return this.generateSequenceDiagram(diagram);
      case DiagramType.FLOWCHART: return this.generateFlowchart(diagram);
      case DiagramType.STATE: return this.generateStateDiagram(diagram);
      case DiagramType.ER: return this.generateERDiagram(diagram);
      case DiagramType.GANTT: return this.generateGanttChart(diagram);
      case DiagramType.PIE: return this.generatePieChart(diagram);
      case DiagramType.MINDMAP: return this.generateMindmap(diagram);
      default: return this.generateFlowchart(diagram);
    }
  }

  private generateClassDiagram(diagram: Diagram): string {
    const lines: string[] = ['classDiagram'];

    for (const node of diagram.nodes) {
      lines.push(`    class ${node.label} {`);
      if (node.attributes) {
        for (const attr of node.attributes) {
          const type = attr.type ? `${attr.type} ` : '';
          lines.push(`        ${attr.visibility}${type}${attr.name}`);
        }
      }
      if (node.methods) {
        for (const method of node.methods) {
          const ret = method.returnType ? ` ${method.returnType}` : '';
          lines.push(`        ${method.visibility}${method.name}(${method.parameters || ''})${ret}`);
        }
      }
      lines.push('    }');
    }

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const arrow = this.classEdgeToArrow(edge.type);
        const label = edge.label ? ` : ${edge.label}` : '';
        lines.push(`    ${source.label} ${arrow} ${target.label}${label}`);
      }
    }

    return lines.join('\n');
  }

  private generateSequenceDiagram(diagram: Diagram): string {
    const lines: string[] = ['sequenceDiagram'];

    for (const node of diagram.nodes) {
      const keyword = node.type === NodeType.ACTOR ? 'actor' : 'participant';
      const alias = (node.properties.alias as string) || node.label;
      lines.push(`    ${keyword} ${alias} as ${node.label}`);
    }

    const sortedEdges = [...diagram.edges].sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
    for (const edge of sortedEdges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const arrow = this.seqEdgeToArrow(edge.type);
        const sourceAlias = (source.properties.alias as string) || source.label;
        const targetAlias = (target.properties.alias as string) || target.label;
        lines.push(`    ${sourceAlias}${arrow}${targetAlias}: ${edge.label || ''}`);
      }
    }

    return lines.join('\n');
  }

  private generateFlowchart(diagram: Diagram): string {
    const dir = diagram.metadata.direction || 'TB';
    const lines: string[] = [`flowchart ${dir}`];

    for (const node of diagram.nodes) {
      const alias = (node.properties.alias as string) || node.label.replace(/\s+/g, '_');
      const shape = this.getFlowchartShape(node);
      lines.push(`    ${alias}${shape}`);
    }

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const sourceAlias = (source.properties.alias as string) || source.label.replace(/\s+/g, '_');
        const targetAlias = (target.properties.alias as string) || target.label.replace(/\s+/g, '_');
        const arrow = this.flowEdgeToArrow(edge.type);
        const label = edge.label ? `|${edge.label}|` : '';
        lines.push(`    ${sourceAlias} ${arrow}${label} ${targetAlias}`);
      }
    }

    return lines.join('\n');
  }

  private generateStateDiagram(diagram: Diagram): string {
    const lines: string[] = ['stateDiagram-v2'];

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const from = source.type === NodeType.START ? '[*]' : source.label.replace(/\s+/g, '_');
        const to = target.type === NodeType.END ? '[*]' : target.label.replace(/\s+/g, '_');
        const label = edge.label ? ` : ${edge.label}` : '';
        lines.push(`    ${from} --> ${to}${label}`);
      }
    }

    return lines.join('\n');
  }

  private generateERDiagram(diagram: Diagram): string {
    const lines: string[] = ['erDiagram'];

    for (const node of diagram.nodes) {
      lines.push(`    ${node.label} {`);
      if (node.attributes) {
        for (const attr of node.attributes) {
          const type = attr.type || 'string';
          lines.push(`        ${type} ${attr.name}`);
        }
      }
      lines.push('    }');
    }

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const rel = this.erEdgeToRelation(edge.type);
        const label = edge.label ? `"${edge.label}"` : '""';
        lines.push(`    ${source.label} ${rel} ${target.label} : ${label}`);
      }
    }

    return lines.join('\n');
  }

  private generateGanttChart(diagram: Diagram): string {
    const lines: string[] = ['gantt', '    dateFormat YYYY-MM-DD'];
    if (diagram.metadata.title) {
      lines.splice(1, 0, `    title ${diagram.metadata.title}`);
    }

    for (const node of diagram.nodes) {
      const taskSpec = (node.properties.taskSpec as string) || 'active, 2024-01-01, 30d';
      lines.push(`    ${node.label} : ${taskSpec}`);
    }

    return lines.join('\n');
  }

  private generatePieChart(diagram: Diagram): string {
    const title = diagram.metadata.title || 'Chart';
    const lines: string[] = [`pie title ${title}`];

    for (const node of diagram.nodes) {
      const value = (node.properties.value as number) || 0;
      lines.push(`    "${node.label}" : ${value}`);
    }

    return lines.join('\n');
  }

  private generateMindmap(diagram: Diagram): string {
    const lines: string[] = ['mindmap'];
    const sorted = [...diagram.nodes].sort((a, b) => {
      const da = (a.properties.depth as number) || 1;
      const db = (b.properties.depth as number) || 1;
      return da - db;
    });

    for (const node of sorted) {
      const depth = (node.properties.depth as number) || 1;
      const indent = '  '.repeat(depth);
      lines.push(`${indent}${node.label}`);
    }

    return lines.join('\n');
  }

  private classEdgeToArrow(type: EdgeType): string {
    switch (type) {
      case EdgeType.INHERITANCE: return '--|>';
      case EdgeType.IMPLEMENTATION: return '..|>';
      case EdgeType.COMPOSITION: return '*--';
      case EdgeType.AGGREGATION: return 'o--';
      case EdgeType.DEPENDENCY: return '..>';
      case EdgeType.DIRECTED_ASSOCIATION: return '-->';
      default: return '--';
    }
  }

  private seqEdgeToArrow(type: EdgeType): string {
    switch (type) {
      case EdgeType.RETURN_MESSAGE: return '-->>';
      case EdgeType.ASYNC_MESSAGE: return '-)';
      default: return '->>';
    }
  }

  private flowEdgeToArrow(type: EdgeType): string {
    switch (type) {
      case EdgeType.DOTTED: return '-.->';
      case EdgeType.BOLD: return '==>';
      default: return '-->';
    }
  }

  private getFlowchartShape(node: DiagramNode): string {
    switch (node.type) {
      case NodeType.DECISION: return `{${node.label}}`;
      case NodeType.DATABASE: return `[(${node.label})]`;
      case NodeType.START: case NodeType.END: return `((${node.label}))`;
      default: return `[${node.label}]`;
    }
  }

  private erEdgeToRelation(type: EdgeType): string {
    switch (type) {
      case EdgeType.ONE_TO_ONE: return '||--||';
      case EdgeType.ONE_TO_MANY: return '||--o{';
      case EdgeType.MANY_TO_MANY: return '}o--o{';
      default: return '||--o{';
    }
  }
}
