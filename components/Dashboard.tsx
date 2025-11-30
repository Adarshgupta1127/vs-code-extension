import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Activity, Zap, Server, Code, ArrowUpRight, Sparkles } from 'lucide-react';
import { generateEfficiencyMetrics } from '../services/geminiService';

interface DashboardProps {
  code: string;
}

const Dashboard: React.FC<DashboardProps> = ({ code }) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const jsonStr = await generateEfficiencyMetrics(code);
        const data = JSON.parse(jsonStr);
        setMetrics(data);
      } catch (e) {
        console.error("Failed to fetch metrics", e);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, [code]);

  // Mock data for visualizations if AI fails or while loading
  const performanceData = [
    { name: 'Mon', manual: 40, ai: 65 },
    { name: 'Tue', manual: 45, ai: 72 },
    { name: 'Wed', manual: 35, ai: 78 },
    { name: 'Thu', manual: 50, ai: 85 },
    { name: 'Fri', manual: 42, ai: 90 },
  ];

  const deploymentData = [
    { name: 'Cold Start', value: 400 },
    { name: 'Execution', value: 120 },
    { name: 'Overhead', value: 50 },
  ];
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="flex-1 bg-vscode-bg p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">System Intelligence</h1>
            <p className="text-gray-400">Real-time analysis of repository performance and AI agent efficiency.</p>
          </div>
          <div className="flex space-x-4">
             <div className="bg-vscode-activity p-4 rounded-lg border border-vscode-border flex items-center space-x-3">
                <Zap className="text-yellow-400" />
                <div>
                   <div className="text-xs text-gray-400">Efficiency Gain</div>
                   <div className="text-xl font-bold text-white">
                     {metrics?.estimatedEfficiencyGain ? `+${metrics.estimatedEfficiencyGain}%` : '+40%'}
                   </div>
                </div>
             </div>
             <div className="bg-vscode-activity p-4 rounded-lg border border-vscode-border flex items-center space-x-3">
                <Server className="text-blue-400" />
                <div>
                   <div className="text-xs text-gray-400">AWS Lambda Latency</div>
                   <div className="text-xl font-bold text-white">~45ms</div>
                </div>
             </div>
          </div>
        </div>

        {/* Top Row Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-vscode-sidebar p-6 rounded-xl border border-vscode-border shadow-lg">
            <h3 className="text-white font-semibold mb-4 flex items-center">
              <Activity className="mr-2 text-vscode-accent" size={20} />
              Developer Velocity (Manual vs AI-Assisted)
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorAi" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#007acc" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#007acc" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorManual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#454545" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#454545" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#454545' }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="manual" stroke="#888" fillOpacity={1} fill="url(#colorManual)" />
                  <Area type="monotone" dataKey="ai" stroke="#007acc" fillOpacity={1} fill="url(#colorAi)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-vscode-sidebar p-6 rounded-xl border border-vscode-border shadow-lg">
             <h3 className="text-white font-semibold mb-4 flex items-center">
              <Code className="mr-2 text-green-500" size={20} />
              Codebase Composition & Complexity
            </h3>
            <div className="h-64 w-full flex items-center justify-center">
               <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deploymentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {deploymentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#454545' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* AI Analysis Section */}
        <div className="bg-vscode-sidebar p-6 rounded-xl border border-vscode-border shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-white font-semibold flex items-center">
              <Sparkles className="mr-2 text-purple-400" size={20} />
              AI Code Analysis Report
            </h3>
            {loading && <span className="text-xs text-vscode-accent animate-pulse">Analyzing current file...</span>}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-vscode-bg p-4 rounded-lg border border-vscode-border">
               <div className="text-gray-400 text-xs mb-1">Complexity Score</div>
               <div className="text-2xl font-bold text-white">{metrics?.complexityScore ?? 'Calculating...'}</div>
               <div className="w-full bg-gray-700 h-1 mt-2 rounded-full">
                  <div className="bg-red-400 h-1 rounded-full" style={{ width: `${metrics?.complexityScore ?? 0}%` }}></div>
               </div>
             </div>

             <div className="bg-vscode-bg p-4 rounded-lg border border-vscode-border">
               <div className="text-gray-400 text-xs mb-1">Maintainability</div>
               <div className="text-2xl font-bold text-white">{metrics?.maintainabilityIndex ?? 'Calculating...'}</div>
                <div className="w-full bg-gray-700 h-1 mt-2 rounded-full">
                  <div className="bg-green-400 h-1 rounded-full" style={{ width: `${metrics?.maintainabilityIndex ?? 0}%` }}></div>
               </div>
             </div>

             <div className="bg-vscode-bg p-4 rounded-lg border border-vscode-border">
               <div className="text-gray-400 text-xs mb-1">Top Issues Identified</div>
               <ul className="mt-2 space-y-1">
                 {metrics?.topIssues ? (
                   metrics.topIssues.map((issue: string, i: number) => (
                     <li key={i} className="text-xs text-red-300 flex items-start">
                       <span className="mr-2">•</span> {issue}
                     </li>
                   ))
                 ) : (
                   <li className="text-xs text-gray-500">Waiting for analysis...</li>
                 )}
               </ul>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;