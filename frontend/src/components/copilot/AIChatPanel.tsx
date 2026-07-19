import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Mic, Paperclip, Copy, Bot, Image as ImageIcon, Trash2, StopCircle } from "lucide-react";
import api from "@/lib/api";

// Simple Markdown Renderer
const MarkdownRenderer = ({ content }: { content: string }) => {
  const parts = content.split(/(```[\s\S]*?```)/g);
  
  return (
    <div className="text-sm leading-relaxed text-gray-200">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const codeLines = part.slice(3, -3).trim().split("\n");
          const language = codeLines[0].trim();
          const code = codeLines.slice(language ? 1 : 0).join("\n");
          return (
            <div key={index} className="my-2 rounded-lg overflow-hidden border border-white/10">
              {language && <div className="bg-gray-800/80 px-3 py-1 text-xs text-gray-400">{language}</div>}
              <pre className="p-3 bg-gray-900/90 overflow-x-auto text-xs text-cyan-300">
                <code>{code}</code>
              </pre>
            </div>
          );
        }
        
        // Handle bold and line breaks
        const formattedText = part
          .split("\n")
          .map((line, i) => {
            const boldParts = line.split(/(\*\*.*?\*\*)/g);
            return (
              <React.Fragment key={i}>
                {boldParts.map((b, j) => {
                  if (b.startsWith("**") && b.endsWith("**")) {
                    return <strong key={j} className="text-white font-semibold">{b.slice(2, -2)}</strong>;
                  }
                  // Handle bullet points
                  if (b.trim().startsWith("- ") || b.trim().startsWith("• ")) {
                    return <span key={j} className="pl-4 block relative before:content-['•'] before:absolute before:left-0 before:text-accent-cyan">{b.slice(2)}</span>;
                  }
                  return <span key={j}>{b}</span>;
                })}
                <br />
              </React.Fragment>
            );
          });
        return <span key={index}>{formattedText}</span>;
      })}
    </div>
  );
};

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  isStreaming?: boolean;
}

interface AIChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  contextData?: any; // For page-specific context
}

const AIChatPanel: React.FC<AIChatPanelProps> = ({ isOpen, onClose, contextData }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", sender: "ai", text: "Hello! I am your Gemini AI Assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text: string = input, hiddenContext?: string) => {
    if (!text.trim() && !hiddenContext) return;
    
    const userMsgId = Date.now().toString();
    if (text.trim()) {
      setMessages(prev => [...prev, { id: userMsgId, sender: "user", text }]);
      setInput("");
    }
    
    setIsTyping(true);
    const aiMsgId = (Date.now() + 1).toString();
    
    // Add empty message for streaming effect
    setMessages(prev => [...prev, { id: aiMsgId, sender: "ai", text: "", isStreaming: true }]);

    try {
      const fullMessage = hiddenContext ? `${hiddenContext}\n\nUser Question: ${text}` : text;
      
      const response = await api.post("/chatbot/chat", {
        message: fullMessage
      });

      // Simulate streaming response
      const answer = response.data.answer;
      let currentText = "";
      const words = answer.split(" ");
      
      for (let i = 0; i < words.length; i++) {
        currentText += words[i] + " ";
        setMessages(prev => 
          prev.map(msg => msg.id === aiMsgId ? { ...msg, text: currentText } : msg)
        );
        await new Promise(r => setTimeout(r, 30)); // 30ms per word
      }
      
      setMessages(prev => 
        prev.map(msg => msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg)
      );
    } catch (error) {
      setMessages(prev => 
        prev.map(msg => msg.id === aiMsgId ? { ...msg, text: "I'm sorry, I encountered an error processing your request.", isStreaming: false } : msg)
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = () => {
    setMessages([{ id: Date.now().toString(), sender: "ai", text: "Chat history cleared. How can I assist?" }]);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const suggestedQuestions = [
    "Is this message a scam?",
    "Explain this investigation.",
    "Summarize this fraud network."
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-24 right-6 w-[400px] h-[600px] z-50 flex flex-col rounded-2xl border border-white/10 glass-panel shadow-2xl overflow-hidden bg-[#0a1526]/95 backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/30">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-accent-cyan to-accent-blue shadow-[0_0_10px_rgba(0,195,255,0.4)]">
                 <Bot size={18} className="text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium text-sm flex items-center gap-1.5">Gemini AI <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded">Expert</span></h3>
                <p className="text-xs text-blue-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                  Online
                </p>
              </div>
            </div>
            <div className="flex gap-2 text-gray-400">
              <button onClick={handleClear} className="p-1.5 hover:bg-white/10 rounded-lg hover:text-white transition-colors" title="Clear Chat">
                <Trash2 size={16} />
              </button>
              <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                  msg.sender === "user" 
                    ? "bg-accent-cyan/20 text-white rounded-br-sm border border-accent-cyan/30" 
                    : "bg-white/5 border border-white/10 rounded-bl-sm"
                }`}>
                  <div className="flex justify-between items-start gap-2">
                    <MarkdownRenderer content={msg.text} />
                    {msg.sender === "ai" && !msg.isStreaming && (
                      <button onClick={() => copyToClipboard(msg.text)} className="text-gray-500 hover:text-gray-300 mt-1 flex-shrink-0">
                        <Copy size={12} />
                      </button>
                    )}
                  </div>
                  {msg.isStreaming && (
                    <span className="inline-block w-1.5 h-4 ml-1 bg-accent-cyan animate-pulse align-middle"></span>
                  )}
                </div>
              </div>
            ))}
            {isTyping && !messages[messages.length - 1]?.isStreaming && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length === 1 && (
            <div className="px-4 pb-3 flex flex-wrap gap-2">
              {suggestedQuestions.map((q, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSend(q)}
                  className="text-xs bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20 rounded-full px-3 py-1.5 hover:bg-accent-cyan/20 transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Area */}
          <div className="p-3 bg-black/30 border-t border-white/10">
            <div className="flex items-center gap-2 bg-[#081120] border border-white/10 rounded-xl px-3 py-2.5 focus-within:border-accent-cyan/50 transition-colors shadow-inner">
              <button className="text-gray-400 hover:text-accent-cyan transition-colors" title="Attach Document">
                <Paperclip size={18} />
              </button>
              <button className="text-gray-400 hover:text-accent-cyan transition-colors" title="Attach Image">
                <ImageIcon size={18} />
              </button>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask Gemini..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 ml-1"
              />
              {isTyping ? (
                <button className="text-red-400 hover:text-red-300 transition-colors p-1 bg-red-400/10 rounded-lg">
                  <StopCircle size={18} />
                </button>
              ) : (
                <button className="text-accent-cyan hover:text-white transition-colors p-1 bg-accent-cyan/10 hover:bg-accent-cyan/20 rounded-lg" onClick={() => handleSend()}>
                  <Send size={18} />
                </button>
              )}
            </div>
            <div className="flex justify-between items-center mt-2.5 px-1">
              <button className="text-xs text-gray-400 hover:text-accent-cyan flex items-center gap-1.5">
                <Mic size={14} /> Voice Input
              </button>
              <span className="text-[10px] text-gray-500 flex items-center gap-1">
                Powered by <Bot size={10} className="text-blue-400"/> Gemini
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AIChatPanel;
