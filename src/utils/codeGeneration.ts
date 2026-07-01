import { Diagram, DiagramNode } from '../models/MetaModel';
import { NodeType } from '../models/DiagramTypes';

/** Generate code from a class diagram in the specified language */
export function generateCodeFromDiagram(diagram: Diagram, language: string): string {
  const classNodes = diagram.nodes.filter(n =>
    n.type === NodeType.CLASS ||
    n.type === NodeType.INTERFACE ||
    n.type === NodeType.ABSTRACT_CLASS ||
    n.type === NodeType.ENUM
  );

  switch (language) {
    case 'typescript': return generateTypeScript(classNodes, diagram);
    case 'java': return generateJava(classNodes, diagram);
    case 'python': return generatePython(classNodes, diagram);
    case 'go': return generateGo(classNodes, diagram);
    case 'csharp': return generateCSharp(classNodes, diagram);
    default: return `// Code generation for ${language} is not yet supported`;
  }
}

function generateTypeScript(nodes: DiagramNode[], diagram: Diagram): string {
  const lines: string[] = [];

  for (const node of nodes) {
    if (node.type === NodeType.ENUM) {
      lines.push(`export enum ${node.label} {`);
      node.attributes?.forEach(a => lines.push(`  ${a.name},`));
      lines.push('}');
    } else if (node.type === NodeType.INTERFACE) {
      lines.push(`export interface ${node.label} {`);
      node.attributes?.forEach(a => {
        const type = mapType(a.type, 'typescript');
        lines.push(`  ${a.name}: ${type};`);
      });
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'typescript');
        lines.push(`  ${m.name}(${m.parameters || ''}): ${ret};`);
      });
      lines.push('}');
    } else {
      const isAbstract = node.type === NodeType.ABSTRACT_CLASS;
      const parent = findParent(node, diagram);
      const parentClause = parent ? ` extends ${parent.label}` : '';
      const impls = findImplementations(node, diagram);
      const implClause = impls.length > 0 ? ` implements ${impls.map(i => i.label).join(', ')}` : '';

      lines.push(`export ${isAbstract ? 'abstract ' : ''}class ${node.label}${parentClause}${implClause} {`);
      node.attributes?.forEach(a => {
        const vis = visibilityToTS(a.visibility);
        const type = mapType(a.type, 'typescript');
        lines.push(`  ${vis}${a.name}: ${type};`);
      });
      lines.push('');
      if (node.attributes?.length) {
        lines.push(`  constructor(${node.attributes.map(a => `${a.name}: ${mapType(a.type, 'typescript')}`).join(', ')}) {`);
        node.attributes.forEach(a => lines.push(`    this.${a.name} = ${a.name};`));
        lines.push('  }');
      }
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'typescript');
        lines.push(`\n  ${visibilityToTS(m.visibility)}${m.name}(${m.parameters || ''}): ${ret} {`);
        lines.push(`    throw new Error('Not implemented');`);
        lines.push('  }');
      });
      lines.push('}');
    }
    lines.push('');
  }

  return lines.join('\n');
}

function generateJava(nodes: DiagramNode[], diagram: Diagram): string {
  const lines: string[] = [];

  for (const node of nodes) {
    if (node.type === NodeType.ENUM) {
      lines.push(`public enum ${node.label} {`);
      node.attributes?.forEach((a, i) => {
        lines.push(`    ${a.name}${i < (node.attributes?.length || 0) - 1 ? ',' : ''}`);
      });
      lines.push('}');
    } else if (node.type === NodeType.INTERFACE) {
      lines.push(`public interface ${node.label} {`);
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'java');
        lines.push(`    ${ret} ${m.name}(${m.parameters || ''});`);
      });
      lines.push('}');
    } else {
      const isAbstract = node.type === NodeType.ABSTRACT_CLASS;
      const parent = findParent(node, diagram);
      const parentClause = parent ? ` extends ${parent.label}` : '';
      lines.push(`public ${isAbstract ? 'abstract ' : ''}class ${node.label}${parentClause} {`);
      node.attributes?.forEach(a => {
        const type = mapType(a.type, 'java');
        lines.push(`    ${visibilityToJava(a.visibility)}${type} ${a.name};`);
      });
      lines.push('');
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'java');
        lines.push(`    ${visibilityToJava(m.visibility)}${ret} ${m.name}(${m.parameters || ''}) {`);
        lines.push(`        throw new UnsupportedOperationException("Not implemented");`);
        lines.push('    }');
      });
      lines.push('}');
    }
    lines.push('');
  }

  return lines.join('\n');
}

function generatePython(nodes: DiagramNode[], diagram: Diagram): string {
  const lines: string[] = ['from dataclasses import dataclass', 'from typing import Optional, List', 'from abc import ABC, abstractmethod', 'from enum import Enum', ''];

  for (const node of nodes) {
    if (node.type === NodeType.ENUM) {
      lines.push(`class ${node.label}(Enum):`);
      node.attributes?.forEach((a, i) => lines.push(`    ${a.name} = ${i + 1}`));
      if (!node.attributes?.length) lines.push('    pass');
    } else if (node.type === NodeType.INTERFACE || node.type === NodeType.ABSTRACT_CLASS) {
      lines.push(`class ${node.label}(ABC):`);
      node.methods?.forEach(m => {
        lines.push(`    @abstractmethod`);
        lines.push(`    def ${m.name}(self${m.parameters ? ', ' + m.parameters : ''}):`);
        lines.push(`        pass`);
      });
      if (!node.methods?.length) lines.push('    pass');
    } else {
      const parent = findParent(node, diagram);
      const parentClause = parent ? `(${parent.label})` : '';
      lines.push(`@dataclass`);
      lines.push(`class ${node.label}${parentClause}:`);
      node.attributes?.forEach(a => {
        const type = mapType(a.type, 'python');
        lines.push(`    ${a.name}: ${type}`);
      });
      lines.push('');
      node.methods?.forEach(m => {
        lines.push(`    def ${m.name}(self${m.parameters ? ', ' + m.parameters : ''}):`);
        lines.push(`        raise NotImplementedError()`);
      });
      if (!node.attributes?.length && !node.methods?.length) lines.push('    pass');
    }
    lines.push('');
  }

  return lines.join('\n');
}

function generateGo(nodes: DiagramNode[], _diagram: Diagram): string {
  const lines: string[] = ['package main', ''];

  for (const node of nodes) {
    if (node.type === NodeType.INTERFACE) {
      lines.push(`type ${node.label} interface {`);
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'go');
        lines.push(`\t${capitalize(m.name)}(${m.parameters || ''}) ${ret}`);
      });
      lines.push('}');
    } else if (node.type === NodeType.ENUM) {
      lines.push(`type ${node.label} int`);
      lines.push('const (');
      node.attributes?.forEach((a, i) => {
        lines.push(`\t${a.name}${i === 0 ? ` ${node.label} = iota` : ''}`);
      });
      lines.push(')');
    } else {
      lines.push(`type ${node.label} struct {`);
      node.attributes?.forEach(a => {
        const type = mapType(a.type, 'go');
        lines.push(`\t${capitalize(a.name)} ${type}`);
      });
      lines.push('}');
      lines.push('');
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'go');
        lines.push(`func (s *${node.label}) ${capitalize(m.name)}(${m.parameters || ''}) ${ret} {`);
        lines.push(`\tpanic("not implemented")`);
        lines.push('}');
      });
    }
    lines.push('');
  }

  return lines.join('\n');
}

function generateCSharp(nodes: DiagramNode[], diagram: Diagram): string {
  const lines: string[] = [];

  for (const node of nodes) {
    if (node.type === NodeType.ENUM) {
      lines.push(`public enum ${node.label}`);
      lines.push('{');
      node.attributes?.forEach((a, i) => {
        lines.push(`    ${a.name}${i < (node.attributes?.length || 0) - 1 ? ',' : ''}`);
      });
      lines.push('}');
    } else if (node.type === NodeType.INTERFACE) {
      lines.push(`public interface ${node.label}`);
      lines.push('{');
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'csharp');
        lines.push(`    ${ret} ${capitalize(m.name)}(${m.parameters || ''});`);
      });
      lines.push('}');
    } else {
      const isAbstract = node.type === NodeType.ABSTRACT_CLASS;
      const parent = findParent(node, diagram);
      const parentClause = parent ? ` : ${parent.label}` : '';
      lines.push(`public ${isAbstract ? 'abstract ' : ''}class ${node.label}${parentClause}`);
      lines.push('{');
      node.attributes?.forEach(a => {
        const type = mapType(a.type, 'csharp');
        lines.push(`    public ${type} ${capitalize(a.name)} { get; set; }`);
      });
      lines.push('');
      node.methods?.forEach(m => {
        const ret = mapType(m.returnType, 'csharp');
        lines.push(`    public ${isAbstract ? 'abstract ' : 'virtual '}${ret} ${capitalize(m.name)}(${m.parameters || ''})`);
        if (!isAbstract) {
          lines.push('    {');
          lines.push(`        throw new NotImplementedException();`);
          lines.push('    }');
        } else {
          lines.push('    ;');
        }
      });
      lines.push('}');
    }
    lines.push('');
  }

  return lines.join('\n');
}

function findParent(node: DiagramNode, diagram: Diagram): DiagramNode | undefined {
  const inheritEdge = diagram.edges.find(e => e.source === node.id && e.type === 'inheritance');
  if (inheritEdge) return diagram.nodes.find(n => n.id === inheritEdge.target);
  return undefined;
}

function findImplementations(node: DiagramNode, diagram: Diagram): DiagramNode[] {
  return diagram.edges
    .filter(e => e.source === node.id && e.type === 'implementation')
    .map(e => diagram.nodes.find(n => n.id === e.target))
    .filter(Boolean) as DiagramNode[];
}

function mapType(type: string | undefined, lang: string): string {
  if (!type) {
    switch (lang) {
      case 'typescript': return 'any';
      case 'java': return 'void';
      case 'python': return 'Any';
      case 'go': return '';
      case 'csharp': return 'void';
      default: return 'void';
    }
  }

  const lower = type.toLowerCase();
  const typeMap: Record<string, Record<string, string>> = {
    string: { typescript: 'string', java: 'String', python: 'str', go: 'string', csharp: 'string' },
    integer: { typescript: 'number', java: 'int', python: 'int', go: 'int', csharp: 'int' },
    int: { typescript: 'number', java: 'int', python: 'int', go: 'int', csharp: 'int' },
    float: { typescript: 'number', java: 'float', python: 'float', go: 'float64', csharp: 'float' },
    double: { typescript: 'number', java: 'double', python: 'float', go: 'float64', csharp: 'double' },
    decimal: { typescript: 'number', java: 'BigDecimal', python: 'Decimal', go: 'float64', csharp: 'decimal' },
    boolean: { typescript: 'boolean', java: 'boolean', python: 'bool', go: 'bool', csharp: 'bool' },
    void: { typescript: 'void', java: 'void', python: 'None', go: '', csharp: 'void' },
    list: { typescript: 'any[]', java: 'List<Object>', python: 'List', go: '[]interface{}', csharp: 'List<object>' },
    map: { typescript: 'Record<string, any>', java: 'Map<String, Object>', python: 'Dict', go: 'map[string]interface{}', csharp: 'Dictionary<string, object>' },
  };

  return typeMap[lower]?.[lang] || type;
}

function visibilityToTS(vis: string): string {
  switch (vis) {
    case '-': return 'private ';
    case '#': return 'protected ';
    case '~': return '';
    default: return '';
  }
}

function visibilityToJava(vis: string): string {
  switch (vis) {
    case '+': return 'public ';
    case '-': return 'private ';
    case '#': return 'protected ';
    default: return '';
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
