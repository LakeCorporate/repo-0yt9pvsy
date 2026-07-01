import { Diagram, DiagramNode, ClassMember } from '../models/MetaModel';
import { DiagramType, NodeType, EdgeType } from '../models/DiagramTypes';

/** Generate PlantUML text from the internal meta-model */
export class PlantUMLGenerator {
  generate(diagram: Diagram): string {
    const lines: string[] = [];
    const startTag = this.getStartTag(diagram.diagramType);
    lines.push(startTag);

    if (diagram.metadata.title) {
      lines.push(`title ${diagram.metadata.title}`);
    }

    if (diagram.metadata.skinParams) {
      for (const [key, value] of Object.entries(diagram.metadata.skinParams)) {
        lines.push(`skinparam ${key} ${value}`);
      }
    }

    lines.push('');

    switch (diagram.diagramType) {
      case DiagramType.CLASS:
        lines.push(...this.generateClassDiagram(diagram));
        break;
      case DiagramType.SEQUENCE:
        lines.push(...this.generateSequenceDiagram(diagram));
        break;
      case DiagramType.USECASE:
        lines.push(...this.generateUseCaseDiagram(diagram));
        break;
      case DiagramType.ACTIVITY:
        lines.push(...this.generateActivityDiagram(diagram));
        break;
      case DiagramType.STATE:
        lines.push(...this.generateStateDiagram(diagram));
        break;
      case DiagramType.COMPONENT:
        lines.push(...this.generateComponentDiagram(diagram));
        break;
      case DiagramType.ER:
        lines.push(...this.generateERDiagram(diagram));
        break;
      case DiagramType.MINDMAP:
        lines.push(...this.generateMindmapDiagram(diagram));
        break;
      default:
        lines.push(...this.generateGenericDiagram(diagram));
        break;
    }

    const endTag = this.getEndTag(diagram.diagramType);
    lines.push('');
    lines.push(endTag);

    return lines.join('\n');
  }

  private getStartTag(type: DiagramType): string {
    switch (type) {
      case DiagramType.MINDMAP: return '@startmindmap';
      case DiagramType.GANTT: return '@startgantt';
      default: return '@startuml';
    }
  }

  private getEndTag(type: DiagramType): string {
    switch (type) {
      case DiagramType.MINDMAP: return '@endmindmap';
      case DiagramType.GANTT: return '@endgantt';
      default: return '@enduml';
    }
  }

  private generateClassDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      const keyword = this.nodeTypeToKeyword(node);
      if (node.stereotype) {
        lines.push(`${keyword} ${node.label} <<${node.stereotype}>> {`);
      } else {
        lines.push(`${keyword} ${node.label} {`);
      }

      if (node.attributes?.length) {
        for (const attr of node.attributes) {
          lines.push(`  ${this.formatMember(attr)}`);
        }
      }

      if (node.attributes?.length && node.methods?.length) {
        lines.push('  --');
      }

      if (node.methods?.length) {
        for (const method of node.methods) {
          lines.push(`  ${this.formatMethod(method)}`);
        }
      }

      lines.push('}');
      lines.push('');
    }

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const arrow = this.edgeTypeToArrow(edge.type);
        const label = edge.label ? ` : ${edge.label}` : '';
        lines.push(`${source.label} ${arrow} ${target.label}${label}`);
      }
    }

    return lines;
  }

  private generateSequenceDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      const keyword = node.type === NodeType.ACTOR ? 'actor' : 'participant';
      lines.push(`${keyword} "${node.label}" as ${node.properties.alias || node.label}`);
    }
    lines.push('');

    const sortedEdges = [...diagram.edges].sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
    for (const edge of sortedEdges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const arrow = this.seqEdgeToArrow(edge.type);
        const sourceAlias = (source.properties.alias as string) || source.label;
        const targetAlias = (target.properties.alias as string) || target.label;
        lines.push(`${sourceAlias} ${arrow} ${targetAlias} : ${edge.label || ''}`);
      }
    }

    return lines;
  }

  private generateUseCaseDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      if (node.type === NodeType.ACTOR) {
        lines.push(`actor "${node.label}"`);
      } else {
        lines.push(`usecase "${node.label}"`);
      }
    }
    lines.push('');

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        lines.push(`${source.label.replace(/\s+/g, '_')} --> ${target.label.replace(/\s+/g, '_')}`);
      }
    }

    return lines;
  }

  private generateActivityDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];
    lines.push('start');

    for (const node of diagram.nodes) {
      if (node.type === NodeType.DECISION) {
        lines.push(`if (${node.label}) then (yes)`);
      } else if (node.type === NodeType.ACTIVITY) {
        lines.push(`:${node.label};`);
      }
    }

    lines.push('stop');
    return lines;
  }

  private generateStateDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      if (node.type !== NodeType.START && node.type !== NodeType.END) {
        lines.push(`state "${node.label}" as ${node.label.replace(/\s+/g, '_')}`);
      }
    }
    lines.push('');

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const from = source.type === NodeType.START ? '[*]' : source.label.replace(/\s+/g, '_');
        const to = target.type === NodeType.END ? '[*]' : target.label.replace(/\s+/g, '_');
        const label = edge.label ? ` : ${edge.label}` : '';
        lines.push(`${from} --> ${to}${label}`);
      }
    }

    return lines;
  }

  private generateComponentDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      const keyword = this.componentNodeKeyword(node.type);
      lines.push(`${keyword} "${node.label}"`);
    }
    lines.push('');

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        lines.push(`[${source.label}] --> [${target.label}]`);
      }
    }

    return lines;
  }

  private generateERDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      lines.push(`entity "${node.label}" {`);
      if (node.attributes) {
        for (const attr of node.attributes) {
          const prefix = attr.visibility === '+' ? '*' : '';
          const type = attr.type ? ` : ${attr.type}` : '';
          lines.push(`  ${prefix}${attr.name}${type}`);
        }
      }
      lines.push('}');
      lines.push('');
    }

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        lines.push(`${source.label} ||--o{ ${target.label}`);
      }
    }

    return lines;
  }

  private generateMindmapDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];
    const nodeDepth = new Map<string, number>();

    for (const node of diagram.nodes) {
      const depth = (node.properties.depth as number) || 1;
      nodeDepth.set(node.id, depth);
      lines.push(`${'*'.repeat(depth)} ${node.label}`);
    }

    return lines;
  }

  private generateGenericDiagram(diagram: Diagram): string[] {
    const lines: string[] = [];

    for (const node of diagram.nodes) {
      lines.push(`rectangle "${node.label}"`);
    }
    lines.push('');

    for (const edge of diagram.edges) {
      const source = diagram.nodes.find(n => n.id === edge.source);
      const target = diagram.nodes.find(n => n.id === edge.target);
      if (source && target) {
        const label = edge.label ? ` : ${edge.label}` : '';
        lines.push(`${source.label} --> ${target.label}${label}`);
      }
    }

    return lines;
  }

  private nodeTypeToKeyword(node: DiagramNode): string {
    switch (node.type) {
      case NodeType.INTERFACE: return 'interface';
      case NodeType.ABSTRACT_CLASS: return 'abstract class';
      case NodeType.ENUM: return 'enum';
      default: return 'class';
    }
  }

  private formatMember(member: ClassMember): string {
    const type = member.type ? ` : ${member.type}` : '';
    return `${member.visibility}${member.name}${type}`;
  }

  private formatMethod(method: ClassMember): string {
    const params = method.parameters || '';
    const returnType = method.returnType ? ` : ${method.returnType}` : '';
    return `${method.visibility}${method.name}(${params})${returnType}`;
  }

  private edgeTypeToArrow(type: EdgeType): string {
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
      case EdgeType.RETURN_MESSAGE: return '-->';
      case EdgeType.ASYNC_MESSAGE: return '->>';
      default: return '->';
    }
  }

  private componentNodeKeyword(type: NodeType): string {
    switch (type) {
      case NodeType.DATABASE: return 'database';
      case NodeType.CLOUD: return 'cloud';
      case NodeType.FOLDER: return 'folder';
      case NodeType.NODE: return 'node';
      case NodeType.PACKAGE: return 'package';
      case NodeType.QUEUE: return 'queue';
      case NodeType.STACK: return 'stack';
      case NodeType.STORAGE: return 'storage';
      default: return 'component';
    }
  }
}
