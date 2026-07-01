/** Rendering theme definitions for diagrams */
export interface DiagramTheme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    border: string;
    accent: string;
    success: string;
    warning: string;
    error: string;
  };
  mermaidTheme: string;
  plantUMLSkinParams: Record<string, string>;
}

export const diagramThemes: DiagramTheme[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Clean and professional default theme',
    colors: {
      primary: '#4F46E5',
      secondary: '#7C3AED',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
      border: '#D1D5DB',
      accent: '#3B82F6',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
    },
    mermaidTheme: 'default',
    plantUMLSkinParams: {
      BackgroundColor: '#FFFFFF',
      ArrowColor: '#333333',
      BorderColor: '#333333',
    },
  },
  {
    id: 'dark',
    name: 'Dark',
    description: 'Dark mode theme for low-light environments',
    colors: {
      primary: '#818CF8',
      secondary: '#A78BFA',
      background: '#1F2937',
      surface: '#374151',
      text: '#F9FAFB',
      border: '#4B5563',
      accent: '#60A5FA',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#F87171',
    },
    mermaidTheme: 'dark',
    plantUMLSkinParams: {
      BackgroundColor: '#1F2937',
      ArrowColor: '#9CA3AF',
      BorderColor: '#6B7280',
      FontColor: '#F9FAFB',
      ClassBackgroundColor: '#374151',
      ClassBorderColor: '#6B7280',
      ClassFontColor: '#F9FAFB',
    },
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    description: 'Technical blueprint style with blue tones',
    colors: {
      primary: '#1E40AF',
      secondary: '#1D4ED8',
      background: '#1E3A5F',
      surface: '#264B73',
      text: '#E0E7FF',
      border: '#3B82F6',
      accent: '#93C5FD',
      success: '#6EE7B7',
      warning: '#FDE68A',
      error: '#FCA5A5',
    },
    mermaidTheme: 'dark',
    plantUMLSkinParams: {
      BackgroundColor: '#1E3A5F',
      ArrowColor: '#93C5FD',
      BorderColor: '#3B82F6',
      FontColor: '#E0E7FF',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Natural green-toned theme',
    colors: {
      primary: '#059669',
      secondary: '#047857',
      background: '#ECFDF5',
      surface: '#D1FAE5',
      text: '#064E3B',
      border: '#6EE7B7',
      accent: '#10B981',
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
    },
    mermaidTheme: 'forest',
    plantUMLSkinParams: {
      BackgroundColor: '#ECFDF5',
      ArrowColor: '#047857',
      BorderColor: '#059669',
      FontColor: '#064E3B',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    description: 'Cool blue ocean-inspired theme',
    colors: {
      primary: '#0284C7',
      secondary: '#0369A1',
      background: '#F0F9FF',
      surface: '#E0F2FE',
      text: '#0C4A6E',
      border: '#7DD3FC',
      accent: '#38BDF8',
      success: '#2DD4BF',
      warning: '#FB923C',
      error: '#FB7185',
    },
    mermaidTheme: 'default',
    plantUMLSkinParams: {
      BackgroundColor: '#F0F9FF',
      ArrowColor: '#0369A1',
      BorderColor: '#0284C7',
      FontColor: '#0C4A6E',
    },
  },
  {
    id: 'sketch',
    name: 'Sketch',
    description: 'Hand-drawn sketch style',
    colors: {
      primary: '#6B7280',
      secondary: '#4B5563',
      background: '#FFFBEB',
      surface: '#FEF3C7',
      text: '#1F2937',
      border: '#9CA3AF',
      accent: '#F59E0B',
      success: '#84CC16',
      warning: '#F97316',
      error: '#EF4444',
    },
    mermaidTheme: 'neutral',
    plantUMLSkinParams: {
      BackgroundColor: '#FFFBEB',
      ArrowColor: '#6B7280',
      BorderColor: '#9CA3AF',
      FontColor: '#1F2937',
      handwritten: 'true',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean minimal black & white theme',
    colors: {
      primary: '#000000',
      secondary: '#374151',
      background: '#FFFFFF',
      surface: '#F3F4F6',
      text: '#000000',
      border: '#E5E7EB',
      accent: '#6B7280',
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
    },
    mermaidTheme: 'neutral',
    plantUMLSkinParams: {
      BackgroundColor: '#FFFFFF',
      ArrowColor: '#000000',
      BorderColor: '#000000',
      FontColor: '#000000',
      Shadowing: 'false',
    },
  },
  {
    id: 'vibrant',
    name: 'Vibrant',
    description: 'Colorful and energetic theme',
    colors: {
      primary: '#8B5CF6',
      secondary: '#EC4899',
      background: '#FAFAF9',
      surface: '#FDF4FF',
      text: '#1E1B4B',
      border: '#C084FC',
      accent: '#F472B6',
      success: '#22D3EE',
      warning: '#FACC15',
      error: '#F43F5E',
    },
    mermaidTheme: 'default',
    plantUMLSkinParams: {
      BackgroundColor: '#FAFAF9',
      ArrowColor: '#8B5CF6',
      BorderColor: '#C084FC',
      FontColor: '#1E1B4B',
    },
  },
];

export function getThemeById(id: string): DiagramTheme {
  return diagramThemes.find(t => t.id === id) || diagramThemes[0];
}
