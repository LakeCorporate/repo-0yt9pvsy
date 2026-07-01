'use client';

import React, { useEffect, useState } from 'react';
import ThreeColumnLayout from '../components/layout/ThreeColumnLayout';
import AIChatPanel from '../components/chat/AIChatPanel';
import CanvasEditor from '../components/canvas/CanvasEditor';
import CodeEditorPanel from '../components/editor/CodeEditorPanel';
import ProjectExplorer from '../components/project/ProjectExplorer';
import Toolbar from '../components/shared/Toolbar';
import TemplateManager from '../components/templates/TemplateManager';
import { useProjectStore } from '../stores/projectStore';

export default function Home() {
  const { initSampleData } = useProjectStore();
  const [showTemplates, setShowTemplates] = useState(false);

  useEffect(() => {
    initSampleData();
  }, [initSampleData]);

  return (
    <>
      <ThreeColumnLayout
        toolbar={<Toolbar onShowTemplates={() => setShowTemplates(true)} />}
        leftPanel={
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-hidden">
              <AIChatPanel />
            </div>
            <ProjectExplorer />
          </div>
        }
        centerPanel={<CanvasEditor />}
        rightPanel={<CodeEditorPanel />}
      />
      <TemplateManager isOpen={showTemplates} onClose={() => setShowTemplates(false)} />
    </>
  );
}
