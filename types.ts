export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
}

export interface FileNode {
  name: string;
  language: string;
  content: string;
}

export enum ViewMode {
  EDITOR = 'EDITOR',
  DASHBOARD = 'DASHBOARD',
  SETTINGS = 'SETTINGS'
}

export interface AnalysisResult {
  efficiencyGain: number;
  suggestions: string[];
  complexityScore: number;
}
