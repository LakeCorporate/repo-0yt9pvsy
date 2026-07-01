import { create } from 'zustand';
import { ChatMessage, generateId } from '../models/MetaModel';
import { DiagramType, DiagramFormat } from '../models/DiagramTypes';

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  aiProvider: 'openai' | 'mock';
  aiApiKey: string;
  aiModel: string;

  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;
  setAiConfig: (config: { provider?: 'openai' | 'mock'; apiKey?: string; model?: string }) => void;

  // AI interactions
  generateDiagram: (prompt: string, diagramType: DiagramType, format: DiagramFormat) => Promise<string>;
  adjustDiagram: (prompt: string, currentCode: string, format: DiagramFormat) => Promise<string>;
  generateDocument: (prompt: string, template: string, diagramCodes: string[]) => Promise<string>;
  generateCodeFromDiagram: (diagramCode: string, format: DiagramFormat, language: string) => Promise<string>;
}

const SAMPLE_RESPONSES: Record<string, string> = {
  class_plantuml: `@startuml
title Class Diagram

class User {
  +id: String
  +name: String
  +email: String
  --
  +login(): Boolean
  +logout(): void
}

class Order {
  +id: String
  +userId: String
  +total: Decimal
  +status: String
  --
  +calculate(): Decimal
  +submit(): void
}

class Product {
  +id: String
  +name: String
  +price: Decimal
  +stock: Integer
  --
  +updateStock(qty: Integer): void
}

User "1" -- "*" Order
Order "*" -- "*" Product

@enduml`,

  sequence_plantuml: `@startuml
title Sequence Diagram

participant Client
participant Server
participant Database

Client -> Server : HTTP Request
activate Server
Server -> Database : Query
activate Database
Database --> Server : Result
deactivate Database
Server --> Client : HTTP Response
deactivate Server

@enduml`,

  flowchart_mermaid: `flowchart TD
    A[Start] --> B{Decision}
    B -->|Option 1| C[Process A]
    B -->|Option 2| D[Process B]
    C --> E[Result]
    D --> E
    E --> F[End]`,

  class_mermaid: `classDiagram
    class Animal {
        +String name
        +int age
        +makeSound() void
    }
    class Dog {
        +String breed
        +fetch() void
    }
    class Cat {
        +bool isIndoor
        +purr() void
    }
    Animal <|-- Dog
    Animal <|-- Cat`,
};

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  aiProvider: 'mock',
  aiApiKey: '',
  aiModel: 'gpt-4',

  addMessage: (message) => {
    const msg: ChatMessage = {
      ...message,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    set(state => ({ messages: [...state.messages, msg] }));
  },

  clearMessages: () => set({ messages: [] }),
  setLoading: (loading) => set({ isLoading: loading }),

  setAiConfig: (config) => {
    set(state => ({
      aiProvider: config.provider || state.aiProvider,
      aiApiKey: config.apiKey || state.aiApiKey,
      aiModel: config.model || state.aiModel,
    }));
  },

  generateDiagram: async (prompt, diagramType, format) => {
    const state = get();
    state.addMessage({ role: 'user', content: prompt });
    set({ isLoading: true });

    try {
      if (state.aiProvider === 'openai' && state.aiApiKey) {
        return await callOpenAI(state.aiApiKey, state.aiModel, buildGeneratePrompt(prompt, diagramType, format));
      }

      // Mock response
      await new Promise(r => setTimeout(r, 1000));
      const key = `${diagramType}_${format}`;
      const code = SAMPLE_RESPONSES[key] || SAMPLE_RESPONSES.class_plantuml;

      state.addMessage({
        role: 'assistant',
        content: `Generated ${diagramType} diagram in ${format} format. You can edit it in the code editor or visual canvas.`,
        diagramCode: code,
        diagramFormat: format,
        diagramType,
      });

      return code;
    } finally {
      set({ isLoading: false });
    }
  },

  adjustDiagram: async (prompt, currentCode, format) => {
    const state = get();
    state.addMessage({ role: 'user', content: `Adjust diagram: ${prompt}` });
    set({ isLoading: true });

    try {
      if (state.aiProvider === 'openai' && state.aiApiKey) {
        return await callOpenAI(state.aiApiKey, state.aiModel, buildAdjustPrompt(prompt, currentCode, format));
      }

      await new Promise(r => setTimeout(r, 1000));
      // Mock: return the current code with a comment
      const adjustedCode = currentCode.replace(
        format === 'plantuml' ? '@enduml' : '',
        format === 'plantuml' ? `\n' Adjusted: ${prompt}\n@enduml` : `\n%% Adjusted: ${prompt}`
      );

      state.addMessage({
        role: 'assistant',
        content: `Adjusted the diagram based on your request: "${prompt}"`,
        diagramCode: adjustedCode,
        diagramFormat: format,
      });

      return adjustedCode;
    } finally {
      set({ isLoading: false });
    }
  },

  generateDocument: async (prompt, template, diagramCodes) => {
    const state = get();
    state.addMessage({ role: 'user', content: `Generate document: ${prompt}` });
    set({ isLoading: true });

    try {
      if (state.aiProvider === 'openai' && state.aiApiKey) {
        return await callOpenAI(state.aiApiKey, state.aiModel, buildDocPrompt(prompt, template, diagramCodes));
      }

      await new Promise(r => setTimeout(r, 1500));
      const doc = `# Project Documentation\n\n## Overview\n${prompt}\n\n## Architecture\nBased on ${diagramCodes.length} diagram(s) in the project.\n\n## Components\n- Component details derived from diagrams\n\n## Data Flow\n- Flow descriptions based on sequence diagrams\n\n---\n*Generated by AI Diagram Editor*`;

      state.addMessage({ role: 'assistant', content: doc });
      return doc;
    } finally {
      set({ isLoading: false });
    }
  },

  generateCodeFromDiagram: async (diagramCode, format, language) => {
    const state = get();
    state.addMessage({ role: 'user', content: `Generate ${language} code from diagram` });
    set({ isLoading: true });

    try {
      if (state.aiProvider === 'openai' && state.aiApiKey) {
        return await callOpenAI(state.aiApiKey, state.aiModel, buildCodeGenPrompt(diagramCode, format, language));
      }

      await new Promise(r => setTimeout(r, 1000));
      const code = generateMockCode(language);
      state.addMessage({ role: 'assistant', content: `Generated ${language} code:\n\`\`\`${language}\n${code}\n\`\`\`` });
      return code;
    } finally {
      set({ isLoading: false });
    }
  },
}));

async function callOpenAI(apiKey: string, model: string, prompt: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: 'You are a diagram and code generation assistant. Generate clean, valid diagram code or source code as requested. Output only the code without markdown code blocks unless specifically asked.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    }),
  });

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

function buildGeneratePrompt(prompt: string, type: string, format: string): string {
  return `Generate a ${type} diagram in ${format} format based on this description:\n${prompt}\n\nOutput only the valid ${format} diagram code.`;
}

function buildAdjustPrompt(prompt: string, code: string, format: string): string {
  return `Adjust this ${format} diagram based on the instruction: "${prompt}"\n\nCurrent diagram:\n${code}\n\nOutput only the updated ${format} diagram code.`;
}

function buildDocPrompt(prompt: string, template: string, codes: string[]): string {
  return `Generate documentation based on these diagrams:\n${codes.join('\n---\n')}\n\nTemplate:\n${template}\n\nInstructions: ${prompt}`;
}

function buildCodeGenPrompt(code: string, format: string, lang: string): string {
  return `Generate ${lang} source code based on this ${format} diagram:\n${code}\n\nGenerate clean, well-structured ${lang} code with appropriate types, classes, and interfaces.`;
}

function generateMockCode(language: string): string {
  switch (language) {
    case 'typescript':
      return `export interface User {\n  id: string;\n  name: string;\n  email: string;\n}\n\nexport class UserService {\n  private users: User[] = [];\n\n  async getUser(id: string): Promise<User | undefined> {\n    return this.users.find(u => u.id === id);\n  }\n\n  async createUser(data: Omit<User, 'id'>): Promise<User> {\n    const user: User = { id: crypto.randomUUID(), ...data };\n    this.users.push(user);\n    return user;\n  }\n}`;
    case 'java':
      return `public class User {\n  private String id;\n  private String name;\n  private String email;\n\n  public User(String id, String name, String email) {\n    this.id = id;\n    this.name = name;\n    this.email = email;\n  }\n\n  // Getters and setters\n  public String getId() { return id; }\n  public String getName() { return name; }\n  public String getEmail() { return email; }\n}`;
    case 'python':
      return `from dataclasses import dataclass\nfrom typing import Optional, List\n\n@dataclass\nclass User:\n    id: str\n    name: str\n    email: str\n\nclass UserService:\n    def __init__(self):\n        self._users: List[User] = []\n\n    def get_user(self, user_id: str) -> Optional[User]:\n        return next((u for u in self._users if u.id == user_id), None)\n\n    def create_user(self, name: str, email: str) -> User:\n        import uuid\n        user = User(id=str(uuid.uuid4()), name=name, email=email)\n        self._users.append(user)\n        return user`;
    default:
      return `// Generated ${language} code\n// Implement based on diagram structure`;
  }
}
