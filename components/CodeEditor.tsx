import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Code2, Sparkles, AlertCircle } from 'lucide-react';
import { ChatMessage, FileNode } from '../types';
import { streamChatResponse } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface CodeEditorProps {
  activeFile: FileNode;
  setActiveFile: (file: FileNode) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ activeFile, setActiveFile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'system',
      content: 'CodeIntel Agent initialized. I can help you navigate, explain, or refactor this code. How can I assist?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const stream = await streamChatResponse(messages, activeFile.content, input);
      
      let fullResponse = "";
      const botMsgId = (Date.now() + 1).toString();
      
      // Add initial empty bot message
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now()
      }]);

      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === botMsgId ? { ...msg, content: fullResponse } : msg
        ));
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'system',
        content: 'Error communicating with Agentic Intelligence. Please check your API key.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-vscode-bg">
      {/* Code View Area */}
      <div className="flex-1 flex flex-col border-r border-vscode-border min-w-0">
        <div className="bg-vscode-header px-4 py-2 text-sm text-gray-400 flex items-center justify-between border-b border-vscode-border">
          <div className="flex items-center space-x-2">
            <Code2 size={16} className="text-vscode-accent" />
            <span className="text-white font-medium">{activeFile.name}</span>
          </div>
          <div className="text-xs">TypeScript • UTF-8</div>
        </div>
        <div className="flex-1 relative overflow-auto font-mono text-sm">
          <textarea
            value={activeFile.content}
            onChange={(e) => setActiveFile({ ...activeFile, content: e.target.value })}
            className="w-full h-full bg-[#1e1e1e] text-[#d4d4d4] p-4 outline-none resize-none leading-relaxed"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Agent Chat Panel */}
      <div className="w-96 flex flex-col bg-vscode-sidebar border-l border-vscode-border shadow-xl z-10">
        <div className="h-10 bg-vscode-header flex items-center px-4 border-b border-vscode-border">
          <Sparkles size={16} className="text-yellow-400 mr-2" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">Agentic Intelligence</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'model' ? 'bg-vscode-accent/20 text-vscode-accent' : 
                msg.role === 'system' ? 'bg-yellow-500/20 text-yellow-500' :
                'bg-gray-700 text-gray-300'
              }`}>
                {msg.role === 'model' ? <Bot size={16} /> : msg.role === 'system' ? <AlertCircle size={16} /> : <User size={16} />}
              </div>
              <div className={`flex-1 text-sm p-3 rounded-lg ${
                msg.role === 'user' ? 'bg-vscode-selection text-white' : 'bg-vscode-activity text-vscode-text'
              }`}>
                 {msg.role === 'model' || msg.role === 'system' ? (
                   <div className="prose prose-invert prose-sm max-w-none">
                     <ReactMarkdown>{msg.content}</ReactMarkdown>
                   </div>
                 ) : (
                   msg.content
                 )}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex items-center space-x-2 text-gray-400 text-xs ml-12">
                <span className="animate-pulse">Agent is thinking...</span>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-vscode-border bg-vscode-bg">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask about this code..."
              className="w-full bg-vscode-activity text-white text-sm rounded-md p-3 pr-10 outline-none border border-vscode-border focus:border-vscode-accent resize-none h-20"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!input.trim() || isTyping}
              className="absolute bottom-3 right-3 text-vscode-accent hover:text-white disabled:opacity-50 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
          <div className="mt-2 text-[10px] text-gray-500 text-center">
            Powered by Gemini 2.5 Flash • Context Aware
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;