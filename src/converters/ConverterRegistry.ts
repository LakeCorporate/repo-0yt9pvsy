import { Diagram } from '../models/MetaModel';
import { DiagramFormat } from '../models/DiagramTypes';
import { PlantUMLParser } from './PlantUMLParser';
import { PlantUMLGenerator } from './PlantUMLGenerator';
import { MermaidParser } from './MermaidParser';
import { MermaidGenerator } from './MermaidGenerator';

/** Central registry for format converters, enabling bi-directional mapping */
export class ConverterRegistry {
  private static plantUMLParser = new PlantUMLParser();
  private static plantUMLGenerator = new PlantUMLGenerator();
  private static mermaidParser = new MermaidParser();
  private static mermaidGenerator = new MermaidGenerator();

  /** Parse source code text into a Diagram meta-model */
  static parse(text: string, format: DiagramFormat): Diagram {
    switch (format) {
      case 'plantuml': return this.plantUMLParser.parse(text);
      case 'mermaid': return this.mermaidParser.parse(text);
      default: throw new Error(`Unsupported format: ${format}`);
    }
  }

  /** Generate source code text from a Diagram meta-model */
  static generate(diagram: Diagram, format: DiagramFormat): string {
    switch (format) {
      case 'plantuml': return this.plantUMLGenerator.generate(diagram);
      case 'mermaid': return this.mermaidGenerator.generate(diagram);
      default: throw new Error(`Unsupported format: ${format}`);
    }
  }

  /** Convert code from one format to another via the meta-model */
  static convert(text: string, fromFormat: DiagramFormat, toFormat: DiagramFormat): string {
    const diagram = this.parse(text, fromFormat);
    return this.generate(diagram, toFormat);
  }

  /** Auto-detect the format of a diagram text */
  static detectFormat(text: string): DiagramFormat {
    const trimmed = text.trim().toLowerCase();
    if (trimmed.startsWith('@start')) return 'plantuml';
    if (
      trimmed.startsWith('classDiagram') ||
      trimmed.startsWith('sequencediagram') ||
      trimmed.startsWith('flowchart') ||
      trimmed.startsWith('graph') ||
      trimmed.startsWith('statediagram') ||
      trimmed.startsWith('erdiagram') ||
      trimmed.startsWith('gantt') ||
      trimmed.startsWith('pie') ||
      trimmed.startsWith('mindmap') ||
      trimmed.startsWith('gitgraph') ||
      trimmed.startsWith('timeline')
    ) {
      return 'mermaid';
    }
    // Default to PlantUML
    return 'plantuml';
  }
}
