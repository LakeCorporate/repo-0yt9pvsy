import { create } from 'zustand';
import { DocumentTemplate, generateId } from '../models/MetaModel';

interface TemplateState {
  templates: DocumentTemplate[];
  activeTemplateId: string | null;

  addTemplate: (template: Omit<DocumentTemplate, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateTemplate: (id: string, updates: Partial<DocumentTemplate>) => void;
  deleteTemplate: (id: string) => void;
  setActiveTemplate: (id: string | null) => void;
  getActiveTemplate: () => DocumentTemplate | undefined;
  initDefaultTemplates: () => void;
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  activeTemplateId: null,

  addTemplate: (template) => {
    const now = new Date().toISOString();
    const newTemplate: DocumentTemplate = {
      ...template,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    set(state => ({ templates: [...state.templates, newTemplate] }));
    return newTemplate.id;
  },

  updateTemplate: (id, updates) => {
    set(state => ({
      templates: state.templates.map(t =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  deleteTemplate: (id) => {
    set(state => ({
      templates: state.templates.filter(t => t.id !== id),
      activeTemplateId: state.activeTemplateId === id ? null : state.activeTemplateId,
    }));
  },

  setActiveTemplate: (id) => set({ activeTemplateId: id }),

  getActiveTemplate: () => {
    const state = get();
    return state.templates.find(t => t.id === state.activeTemplateId);
  },

  initDefaultTemplates: () => {
    const state = get();
    if (state.templates.length > 0) return;

    const templates: Omit<DocumentTemplate, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: 'Project Overview',
        description: 'Generate a high-level project overview document',
        content: `# {{projectName}} - Project Overview

## Introduction
{{introduction}}

## System Architecture
{{architectureDiagram}}

## Key Components
{{componentsList}}

## Data Model
{{dataModelDiagram}}

## Technology Stack
{{techStack}}

## Deployment
{{deploymentInfo}}

---
*Generated on {{date}}*`,
        variables: [
          { name: 'projectName', description: 'Project name', type: 'text', required: true },
          { name: 'introduction', description: 'Project introduction', type: 'text', required: true },
          { name: 'architectureDiagram', description: 'Architecture diagram', type: 'diagram', required: false },
          { name: 'componentsList', description: 'List of key components', type: 'list', required: false },
          { name: 'dataModelDiagram', description: 'Data model diagram', type: 'diagram', required: false },
          { name: 'techStack', description: 'Technology stack details', type: 'text', required: false },
          { name: 'deploymentInfo', description: 'Deployment information', type: 'text', required: false },
          { name: 'date', description: 'Generation date', type: 'text', defaultValue: new Date().toLocaleDateString(), required: false },
        ],
        outputFormat: 'markdown',
      },
      {
        name: 'API Documentation',
        description: 'Generate API documentation from class/component diagrams',
        content: `# {{apiName}} API Documentation

## Overview
{{overview}}

## Endpoints
{{endpointsList}}

## Data Models
{{dataModels}}

## Authentication
{{authInfo}}

## Error Handling
{{errorHandling}}

## Examples
{{examples}}`,
        variables: [
          { name: 'apiName', description: 'API name', type: 'text', required: true },
          { name: 'overview', description: 'API overview', type: 'text', required: true },
          { name: 'endpointsList', description: 'List of endpoints', type: 'list', required: true },
          { name: 'dataModels', description: 'Data model diagrams', type: 'diagram', required: false },
          { name: 'authInfo', description: 'Authentication details', type: 'text', required: false },
          { name: 'errorHandling', description: 'Error handling info', type: 'text', required: false },
          { name: 'examples', description: 'Usage examples', type: 'code', required: false },
        ],
        outputFormat: 'markdown',
      },
      {
        name: 'Technical Design Doc',
        description: 'Generate a technical design document',
        content: `# Technical Design: {{featureName}}

## Problem Statement
{{problemStatement}}

## Proposed Solution
{{solution}}

## Architecture
{{architectureDiagram}}

## Sequence Flow
{{sequenceDiagram}}

## Data Changes
{{dataChanges}}

## Testing Strategy
{{testingStrategy}}

## Rollout Plan
{{rolloutPlan}}

## Risks and Mitigations
{{risks}}`,
        variables: [
          { name: 'featureName', description: 'Feature name', type: 'text', required: true },
          { name: 'problemStatement', description: 'Problem being solved', type: 'text', required: true },
          { name: 'solution', description: 'Proposed solution', type: 'text', required: true },
          { name: 'architectureDiagram', description: 'Architecture diagram', type: 'diagram', required: false },
          { name: 'sequenceDiagram', description: 'Sequence diagram', type: 'diagram', required: false },
          { name: 'dataChanges', description: 'Data model changes', type: 'text', required: false },
          { name: 'testingStrategy', description: 'Testing approach', type: 'text', required: false },
          { name: 'rolloutPlan', description: 'Deployment plan', type: 'text', required: false },
          { name: 'risks', description: 'Risks and mitigations', type: 'list', required: false },
        ],
        outputFormat: 'markdown',
      },
    ];

    const now = new Date().toISOString();
    const fullTemplates = templates.map(t => ({
      ...t,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }));

    set({ templates: fullTemplates });
  },
}));
