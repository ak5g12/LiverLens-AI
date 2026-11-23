import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  User,
  Send,
  Sparkles,
  Trash2,
  AlertCircle,
  ShieldAlert,
  Info,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { assistantAPI, dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AIAssistant = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [latestReport, setLatestReport] = useState(null);
  const [apiConfigured, setApiConfigured] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    'How is my liver health based on my latest report?',
    'What does my machine learning prediction mean?',
    'Why is my ALT level high?',
    'What does bilirubin mean?',
    'What should I do next after this screening?',
    'What foods and habits support healthy liver function?',
  ];

  useEffect(() => {
    loadChatHistory();
    fetchUserContext();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    try {
      const res = await assistantAPI.getHistory();
      if (res.data?.messages && res.data.messages.length > 0) {
        setMessages(res.data.messages);
      } else {
        // Welcome default message
        setMessages([
          {
            role: 'assistant',
            content:
              `Hello ${user?.full_name?.split(' ')[0] || ''}! I am your **LiverLens AI Health Assistant**.\n\n` +
              `I can explain your Liver Function Test (LFT) numbers, help you understand what enzymes like ALT or Bilirubin mean, and suggest evidence-based habits for maintaining a healthy liver.\n\n` +
              `*Disclaimer: I am an educational health screener, not a doctor. I do not provide clinical diagnoses or prescriptions.*`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.warn('Could not load chat history:', err);
    }
  };

  const fetchUserContext = async () => {
    try {
      const res = await dashboardAPI.getData();
      if (res.data?.stats?.latest_prediction) {
        setLatestReport(res.data.stats.latest_prediction);
      }
    } catch (err) {
      console.warn('Could not load report context:', err);
    }
  };

  const handleSend = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    setInputText('');
    const newMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMsg]);

    try {
      setLoading(true);
      const res = await assistantAPI.sendMessage(text);
      setApiConfigured(res.data?.api_configured);
      const replyMsg = {
        role: 'assistant',
        content: res.data.reply,
        timestamp: res.data.timestamp || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      const errReply = {
        role: 'assistant',
        content: 'I apologize, but I encountered an issue processing your request. Please try again.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errReply]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Clear all conversation history?')) {
      try {
        await assistantAPI.clearHistory();
        setMessages([
          {
            role: 'assistant',
            content: 'Conversation history cleared. How can I assist you with your liver health today?',
            timestamp: new Date().toISOString(),
          },
        ]);
      } catch (err) {
        alert('Failed to clear history: ' + err.message);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-fadeIn pb-16 flex flex-col h-[calc(100vh-8rem)]">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">AI Health Assistant</h1>
              <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold">
                Live Educator
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Interactive guidance grounded in your laboratory screening history
            </p>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-xs font-semibold flex items-center space-x-1"
          title="Clear Conversation"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">Clear Chat</span>
        </button>
      </div>

      {/* Latest Report Context Ribbon (if available) */}
      {latestReport && (
        <div className="p-3 bg-teal-50/80 border border-teal-200 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-teal-600 flex-shrink-0" />
            <span className="text-teal-900">
              Connected to Latest Report (<strong>{latestReport.assessment_category}</strong>, {new Date(latestReport.created_at).toLocaleDateString()})
            </span>
          </div>
          <span className="text-[10px] text-teal-700 font-semibold bg-white px-2 py-0.5 rounded-full border border-teal-200">
            Context Active
          </span>
        </div>
      )}

      {/* Chat Messages Container */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm overflow-y-auto space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={idx}
              className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  isUser
                    ? 'bg-slate-900 text-white'
                    : 'bg-gradient-to-tr from-teal-600 to-teal-400 text-white shadow-sm'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Content Bubble */}
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  isUser
                    ? 'bg-teal-600 text-white rounded-tr-none'
                    : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.content}
                <div
                  className={`text-[10px] mt-2 font-medium ${
                    isUser ? 'text-teal-200 text-right' : 'text-slate-400 text-left'
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-500 flex items-center space-x-2">
              <div className="flex space-x-1">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]"></span>
              </div>
              <span>Assistant is analyzing medical context...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Chips */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-slate-400 block px-1">
          Suggested Topics:
        </span>
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              disabled={loading}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 text-slate-600 text-xs font-medium border border-slate-200 whitespace-nowrap transition-colors flex-shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question about your liver tests, enzymes, or diet..."
          disabled={loading}
          className="flex-1 px-4 py-2 text-xs sm:text-sm rounded-xl focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-sm transition-all disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
