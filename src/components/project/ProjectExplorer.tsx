'use client';

import React, { useState } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useDiagramStore } from '../../stores/diagramStore';
import { useThemeStore } from '../../stores/themeStore';
import { DiagramType, DiagramTypeInfo, DiagramFormat } from '../../models/DiagramTypes';

export default function ProjectExplorer() {
  const {
    projects, activeProjectId, activeResourceId, activeDiagramId,
    addProject, deleteProject, setActiveProject,
    addResource, setActiveResource,
    addDiagram, setActiveDiagram,
  } = useProjectStore();
  const { setDiagram } = useDiagramStore();
  const { uiMode } = useThemeStore();
  const isDark = uiMode === 'dark';

  const [showNewProject, setShowNewProject] = useState(false);
  const [showNewResource, setShowNewResource] = useState(false);
  const [showNewDiagram, setShowNewDiagram] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDiagramType, setNewDiagramType] = useState<DiagramType>(DiagramType.CLASS);
  const [newDiagramFormat, setNewDiagramFormat] = useState<DiagramFormat>('plantuml');
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const [expandedResources, setExpandedResources] = useState<Set<string>>(new Set());

  const toggleProject = (id: string) => {
    const next = new Set(expandedProjects);
    if (next.has(id)) next.delete(id); else next.add(id);
    setExpandedProjects(next);
  };

  const toggleResource = (id: string) => {
    const next = new Set(expandedResources);
    if (next.has(id)) next.delete(id); else next.add(id);
    setExpandedResources(next);
  };

  const handleSelectDiagram = (projectId: string, resourceId: string, diagramId: string) => {
    setActiveProject(projectId);
    setActiveResource(resourceId);
    setActiveDiagram(diagramId);

    const project = projects.find(p => p.id === projectId);
    const resource = project?.resources.find(r => r.id === resourceId);
    const diagram = resource?.diagrams.find(d => d.id === diagramId);
    if (diagram) {
      setDiagram(diagram);
    }
  };

  const handleCreateProject = () => {
    if (!newName.trim()) return;
    const id = addProject(newName);
    setActiveProject(id);
    setNewName('');
    setShowNewProject(false);
    setExpandedProjects(prev => new Set(prev).add(id));
  };

  const handleCreateResource = () => {
    if (!newName.trim() || !activeProjectId) return;
    const id = addResource(activeProjectId, newName);
    setActiveResource(id);
    setNewName('');
    setShowNewResource(false);
    setExpandedResources(prev => new Set(prev).add(id));
  };

  const handleCreateDiagram = () => {
    if (!newName.trim() || !activeProjectId || !activeResourceId) return;
    const id = addDiagram(activeProjectId, activeResourceId, newName, newDiagramType, newDiagramFormat);
    setActiveDiagram(id);
    setNewName('');
    setShowNewDiagram(false);
    handleSelectDiagram(activeProjectId, activeResourceId, id);
  };

  const itemClasses = (active: boolean) =>
    `flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer text-xs transition-colors ${
      active
        ? 'bg-indigo-600 text-white'
        : isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
    }`;

  return (
    <div className={`border-t flex flex-col overflow-hidden ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
      <div className={`p-2 border-b flex items-center justify-between ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <span className="text-xs font-semibold">Projects</span>
        <button
          onClick={() => { setShowNewProject(true); setNewName(''); }}
          className={`p-1 rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          title="New Project"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      {/* New Project Form */}
      {showNewProject && (
        <div className="p-2 space-y-1">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
            placeholder="Project name"
            className={`w-full text-xs p-1.5 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
            autoFocus
          />
          <div className="flex gap-1">
            <button onClick={handleCreateProject} className="text-xs px-2 py-1 bg-indigo-600 text-white rounded">Create</button>
            <button onClick={() => setShowNewProject(false)} className="text-xs px-2 py-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-1">
        {projects.map(project => (
          <div key={project.id} className="mb-1">
            <div
              className={itemClasses(activeProjectId === project.id && !activeResourceId)}
              onClick={() => { toggleProject(project.id); setActiveProject(project.id); }}
            >
              <svg className={`w-3 h-3 transition-transform ${expandedProjects.has(project.id) ? 'rotate-90' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
              <svg className="w-3.5 h-3.5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
              </svg>
              <span className="flex-1 truncate">{project.name}</span>
              <button
                onClick={(e) => { e.stopPropagation(); deleteProject(project.id); }}
                className="opacity-0 group-hover:opacity-100 hover:text-red-500"
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {expandedProjects.has(project.id) && (
              <div className="ml-4">
                {/* Add resource button */}
                {activeProjectId === project.id && (
                  <button
                    onClick={() => { setShowNewResource(true); setNewName(''); }}
                    className={`flex items-center gap-1 px-2 py-1 text-xs w-full rounded ${isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Add Resource
                  </button>
                )}

                {showNewResource && activeProjectId === project.id && (
                  <div className="p-1 space-y-1">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreateResource()}
                      placeholder="Resource name"
                      className={`w-full text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                      autoFocus
                    />
                    <div className="flex gap-1">
                      <button onClick={handleCreateResource} className="text-xs px-2 py-0.5 bg-indigo-600 text-white rounded">Create</button>
                      <button onClick={() => setShowNewResource(false)} className="text-xs px-2 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
                    </div>
                  </div>
                )}

                {project.resources.map(resource => (
                  <div key={resource.id} className="mb-0.5">
                    <div
                      className={itemClasses(activeResourceId === resource.id && !activeDiagramId)}
                      onClick={() => { toggleResource(resource.id); setActiveResource(resource.id); }}
                    >
                      <svg className={`w-3 h-3 transition-transform ${expandedResources.has(resource.id) ? 'rotate-90' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                      <svg className="w-3.5 h-3.5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <span className="flex-1 truncate">{resource.name}</span>
                    </div>

                    {expandedResources.has(resource.id) && (
                      <div className="ml-4">
                        {activeResourceId === resource.id && (
                          <button
                            onClick={() => { setShowNewDiagram(true); setNewName(''); }}
                            className={`flex items-center gap-1 px-2 py-1 text-xs w-full rounded ${isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
                          >
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                            Add Diagram
                          </button>
                        )}

                        {showNewDiagram && activeResourceId === resource.id && (
                          <div className="p-1 space-y-1">
                            <input
                              type="text"
                              value={newName}
                              onChange={(e) => setNewName(e.target.value)}
                              placeholder="Diagram name"
                              className={`w-full text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                              autoFocus
                            />
                            <select
                              value={newDiagramType}
                              onChange={(e) => setNewDiagramType(e.target.value as DiagramType)}
                              className={`w-full text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                            >
                              {Object.entries(DiagramTypeInfo).map(([key, info]) => (
                                <option key={key} value={key}>{info.label}</option>
                              ))}
                            </select>
                            <select
                              value={newDiagramFormat}
                              onChange={(e) => setNewDiagramFormat(e.target.value as DiagramFormat)}
                              className={`w-full text-xs p-1 rounded border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                            >
                              <option value="plantuml">PlantUML</option>
                              <option value="mermaid">Mermaid</option>
                            </select>
                            <div className="flex gap-1">
                              <button onClick={handleCreateDiagram} className="text-xs px-2 py-0.5 bg-indigo-600 text-white rounded">Create</button>
                              <button onClick={() => setShowNewDiagram(false)} className="text-xs px-2 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
                            </div>
                          </div>
                        )}

                        {resource.diagrams.map(diagram => (
                          <div
                            key={diagram.id}
                            className={itemClasses(activeDiagramId === diagram.id)}
                            onClick={() => handleSelectDiagram(project.id, resource.id, diagram.id)}
                          >
                            <svg className="w-3.5 h-3.5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="18" height="18" rx="2" />
                              <path d="M3 9h18M9 21V9" />
                            </svg>
                            <span className="flex-1 truncate">{diagram.name}</span>
                            <span className={`text-[10px] px-1 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-200'}`}>
                              {diagram.metadata.format}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {projects.length === 0 && (
          <div className={`text-center py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-xs">No projects yet</p>
            <p className="text-[10px] mt-1">Create a project to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
