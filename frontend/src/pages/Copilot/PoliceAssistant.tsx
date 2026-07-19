/**
 * PoliceAssistant.tsx — Cyber Analyst AI Copilot
 * Workspace split-pane containing prompt lists, history threads, and streaming response logs.
 */
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ChatWindow from "@/components/copilot/ChatWindow";
import PromptSuggestions from "@/components/copilot/PromptSuggestions";
import ConversationSidebar from "@/components/copilot/ConversationSidebar";
import { Sparkles, Brain } from "lucide-react";
import type { CopilotMessage } from "@/services/copilotService";

const PoliceAssistant = () => {
  const [messages, setMessages] = useState<CopilotMessage[]>([]);

  const handleSend = (text: string) => {
    const userMsg: CopilotMessage = { id: Math.random().toString(), session_id: "sp", sender: "user", content: text, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      const reply: CopilotMessage = {
        id: Math.random().toString(),
        session_id: "sp",
        sender: "copilot",
        content: `Forensic AI assistant successfully processed the investigation instruction command "${text}". Tracing related bank accounts and compiling indicators.`,
        created_at: new Date().toISOString(),
        citations: [{ title: "Case Files Ledger", source: "complaints/list" }],
      };
      setMessages(prev => [...prev, reply]);
    }, 1000);
  };

  return (
    <DashboardLayout
      title="Police Assistant"
      breadcrumbs={[{ label: "AI Copilot" }, { label: "Police Assistant" }]}
    >
      <div className="p-5 max-w-6xl mx-auto space-y-5">
        <div className="flex items-center gap-2">
          <Brain size={18} className="text-accent-purple" />
          <h1 className="font-heading font-bold text-2xl text-white">Forensic Cyber Copilot</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Recent threads sidebar (3/12) */}
          <div className="lg:col-span-3">
            <ConversationSidebar onSelectSession={() => {}} />
          </div>

          {/* Core conversation panel (6/12) */}
          <div className="lg:col-span-6">
            <ChatWindow messages={messages} onSend={handleSend} />
          </div>

          {/* Prompts list sidebar (3/12) */}
          <div className="lg:col-span-3">
            <PromptSuggestions mode="Police" onSelect={handleSend} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PoliceAssistant;
