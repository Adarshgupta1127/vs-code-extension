import React from 'react';
import { Layout, BarChart2, FileCode, Settings, Github, Search, Box } from 'lucide-react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const iconClass = (active: boolean) => 
    `p-3 cursor-pointer transition-colors duration-200 ${active ? 'text-white border-l-2 border-vscode-accent' : 'text-gray-500 hover:text-white'}`;

  return (
    <div className="w-16 bg-vscode-activity flex flex-col items-center py-4 border-r border-vscode-border h-full flex-shrink-0">
      <div className="mb-8 text-vscode-accent">
        <Box size={32} />
      </div>
      
      <div 
        className={iconClass(currentView === ViewMode.EDITOR)}
        onClick={() => setView(ViewMode.EDITOR)}
        title="Code Explorer"
      >
        <FileCode size={24} />
      </div>

      <div className={iconClass(false)} title="Search (Simulated)">
        <Search size={24} />
      </div>

      <div 
        className={iconClass(currentView === ViewMode.DASHBOARD)}
        onClick={() => setView(ViewMode.DASHBOARD)}
        title="Efficiency Dashboard"
      >
        <BarChart2 size={24} />
      </div>

      <div 
        className={iconClass(false)}
        title="Source Control"
      >
        <Github size={24} />
      </div>

      <div className="mt-auto">
        <div 
           className={iconClass(currentView === ViewMode.SETTINGS)}
           onClick={() => setView(ViewMode.SETTINGS)}
           title="Settings"
        >
          <Settings size={24} />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;