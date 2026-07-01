import { create } from 'zustand';
import { Project, Resource, Diagram, createEmptyProject, createEmptyResource, createEmptyDiagram } from '../models/MetaModel';
import { DiagramType, DiagramFormat } from '../models/DiagramTypes';

interface ProjectState {
  projects: Project[];
  activeProjectId: string | null;
  activeResourceId: string | null;
  activeDiagramId: string | null;

  // Project CRUD
  addProject: (name: string) => string;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string | null) => void;

  // Resource CRUD
  addResource: (projectId: string, name: string) => string;
  updateResource: (projectId: string, resourceId: string, updates: Partial<Resource>) => void;
  deleteResource: (projectId: string, resourceId: string) => void;
  setActiveResource: (id: string | null) => void;

  // Diagram CRUD
  addDiagram: (projectId: string, resourceId: string, name: string, type: DiagramType, format?: DiagramFormat) => string;
  updateDiagram: (projectId: string, resourceId: string, diagramId: string, updates: Partial<Diagram>) => void;
  deleteDiagram: (projectId: string, resourceId: string, diagramId: string) => void;
  setActiveDiagram: (id: string | null) => void;

  // Getters
  getActiveProject: () => Project | undefined;
  getActiveResource: () => Resource | undefined;
  getActiveDiagram: () => Diagram | undefined;

  // Initialize with sample data
  initSampleData: () => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  activeProjectId: null,
  activeResourceId: null,
  activeDiagramId: null,

  addProject: (name: string) => {
    const project = createEmptyProject(name);
    set(state => ({ projects: [...state.projects, project] }));
    return project.id;
  },

  updateProject: (id, updates) => {
    set(state => ({
      projects: state.projects.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      ),
    }));
  },

  deleteProject: (id) => {
    set(state => ({
      projects: state.projects.filter(p => p.id !== id),
      activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
    }));
  },

  setActiveProject: (id) => set({ activeProjectId: id }),

  addResource: (projectId, name) => {
    const resource = createEmptyResource(name);
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? { ...p, resources: [...p.resources, resource], updatedAt: new Date().toISOString() } : p
      ),
    }));
    return resource.id;
  },

  updateResource: (projectId, resourceId, updates) => {
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? {
          ...p,
          resources: p.resources.map(r =>
            r.id === resourceId ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
          ),
        } : p
      ),
    }));
  },

  deleteResource: (projectId, resourceId) => {
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? { ...p, resources: p.resources.filter(r => r.id !== resourceId) } : p
      ),
      activeResourceId: state.activeResourceId === resourceId ? null : state.activeResourceId,
    }));
  },

  setActiveResource: (id) => set({ activeResourceId: id }),

  addDiagram: (projectId, resourceId, name, type, format = 'plantuml') => {
    const diagram = createEmptyDiagram(name, type, format);
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? {
          ...p,
          resources: p.resources.map(r =>
            r.id === resourceId ? { ...r, diagrams: [...r.diagrams, diagram] } : r
          ),
        } : p
      ),
    }));
    return diagram.id;
  },

  updateDiagram: (projectId, resourceId, diagramId, updates) => {
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? {
          ...p,
          resources: p.resources.map(r =>
            r.id === resourceId ? {
              ...r,
              diagrams: r.diagrams.map(d =>
                d.id === diagramId ? { ...d, ...updates, metadata: { ...d.metadata, ...updates.metadata, updatedAt: new Date().toISOString() } } : d
              ),
            } : r
          ),
        } : p
      ),
    }));
  },

  deleteDiagram: (projectId, resourceId, diagramId) => {
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? {
          ...p,
          resources: p.resources.map(r =>
            r.id === resourceId ? { ...r, diagrams: r.diagrams.filter(d => d.id !== diagramId) } : r
          ),
        } : p
      ),
      activeDiagramId: state.activeDiagramId === diagramId ? null : state.activeDiagramId,
    }));
  },

  setActiveDiagram: (id) => set({ activeDiagramId: id }),

  getActiveProject: () => {
    const state = get();
    return state.projects.find(p => p.id === state.activeProjectId);
  },

  getActiveResource: () => {
    const state = get();
    const project = state.projects.find(p => p.id === state.activeProjectId);
    return project?.resources.find(r => r.id === state.activeResourceId);
  },

  getActiveDiagram: () => {
    const state = get();
    const project = state.projects.find(p => p.id === state.activeProjectId);
    const resource = project?.resources.find(r => r.id === state.activeResourceId);
    return resource?.diagrams.find(d => d.id === state.activeDiagramId);
  },

  initSampleData: () => {
    const state = get();
    if (state.projects.length > 0) return;

    const project = createEmptyProject('Sample Project');
    project.description = 'A sample project to demonstrate the diagram editor';

    const resource = createEmptyResource('Architecture Diagrams');
    resource.description = 'System architecture diagrams';

    const classDiagram = createEmptyDiagram('User System', DiagramType.CLASS, 'plantuml');
    classDiagram.metadata.rawCode = `@startuml
title User System Class Diagram

class User {
  +id: String
  +name: String
  +email: String
  --
  +login(): Boolean
  +logout(): void
  +getProfile(): Profile
}

class Profile {
  +userId: String
  +avatar: String
  +bio: String
  --
  +update(data: Map): void
}

class Role {
  +id: String
  +name: String
  +permissions: List
}

User "1" -- "1" Profile
User "*" -- "*" Role

@enduml`;

    const flowDiagram = createEmptyDiagram('Login Flow', DiagramType.FLOWCHART, 'mermaid');
    flowDiagram.metadata.rawCode = `flowchart TD
    A[Start] --> B{Is user logged in?}
    B -->|Yes| C[Show Dashboard]
    B -->|No| D[Show Login Form]
    D --> E[Enter Credentials]
    E --> F{Valid?}
    F -->|Yes| G[Create Session]
    G --> C
    F -->|No| H[Show Error]
    H --> D`;

    resource.diagrams = [classDiagram, flowDiagram];
    project.resources = [resource];

    set({
      projects: [project],
      activeProjectId: project.id,
      activeResourceId: resource.id,
      activeDiagramId: classDiagram.id,
    });
  },
}));
