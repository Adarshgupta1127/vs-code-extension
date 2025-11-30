import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import CodeEditor from './components/CodeEditor';
import Dashboard from './components/Dashboard';
import { ViewMode, FileNode } from './types';

// Initial Mock Data
const INITIAL_CODE = `import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Client-Server Architecture Optimization Demo
// This component fetches data from a serverless AWS Lambda function

interface UserData {
  id: string;
  name: string;
  role: string;
  lastActive: string;
}

export const UserDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Simulated semantic search endpoint
  const searchUsers = async (query: string) => {
    setIsLoading(true);
    try {
      // In a real scenario, this hits an optimized Node.js express route
      // which acts as a proxy to AWS Lambda
      const response = await axios.post('/api/semantic-search', { query });
      setUsers(response.data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial data load optimization
    // Uses cached result if available
    searchUsers("active_developers");
  }, []);

  return (
    <div className="dashboard-container">
      <h1>Developer Activity</h1>
      {isLoading ? <Spinner /> : <UserList users={users} />}
    </div>
  );
};`;

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.EDITOR);
  const [activeFile, setActiveFile] = useState<FileNode>({
    name: 'UserDashboard.tsx',
    language: 'typescript',
    content: INITIAL_CODE
  });

  return (
    <div className="flex h-screen w-full bg-vscode-bg text-vscode-text overflow-hidden font-sans">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Status Bar Simulator */}
        <div className="h-8 bg-vscode-header border-b border-vscode-border flex items-center justify-center text-xs text-gray-500 select-none">
          CodeIntel Agent • VS Code Extension Preview • v1.0.4
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {currentView === ViewMode.EDITOR && (
            <CodeEditor activeFile={activeFile} setActiveFile={setActiveFile} />
          )}
          {currentView === ViewMode.DASHBOARD && (
            <Dashboard code={activeFile.content} />
          )}
          {currentView === ViewMode.SETTINGS && (
            <div className="p-10 flex flex-col items-center justify-center w-full h-full text-center">
              <h2 className="text-2xl font-bold mb-4">Settings</h2>
              <p className="text-gray-400 max-w-md">
                This is a simulated environment. The Agentic AI connects to the Google Gemini API to parse the code in the editor.
                Ensure your API KEY is set in the environment.
              </p>
            </div>
          )}
        </div>
        
        {/* Bottom Status Bar */}
        <div className="h-6 bg-vscode-accent text-white flex items-center px-4 text-xs justify-between select-none z-20">
           <div className="flex items-center space-x-4">
             <span>main*</span>
             <span>0 errors, 0 warnings</span>
           </div>
           <div className="flex items-center space-x-4">
             <span>Ln 12, Col 34</span>
             <span>UTF-8</span>
             <span>TypeScript</span>
             <span className="font-bold">Agent Active</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default App;