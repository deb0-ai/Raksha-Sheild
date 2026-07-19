/**
 * CitizenAssistant.tsx — Citizen AI Helper
 * Specialized citizen chatbot detailing safety tips, how to report scams, etc.
 */
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ChatWindow from "@/components/copilot/ChatWindow";
import PromptSuggestions from "@/components/copilot/PromptSuggestions";
import { Sparkles } from "lucide-react";
import type { CopilotMessage } from "@/services/copilotService";

const CitizenAssistant = () => {
  const [messages, setMessages] = useState<CopilotMessage[]>([]);

  const handleSend = (text: string) => {
    const userMsg: CopilotMessage = { id: Math.random().toString(), session_id: "sc", sender: "user", content: text, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      const reply: CopilotMessage = {
        id: Math.random().toString(),
        session_id: "sc",
        sender: "copilot",
        content: `I received your prompt regarding "${text}". Citizens can file immediate cyber reports directly via our Complaint Management Wizard or contact our emergency safety dispatchers.`,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, reply]);
    }, 1000);
  };

  return (
    <DashboardLayout
      title="Citizen Assistant"
      breadcrumbs={[{ label: "AI Copilot" }, { label: "Citizen Assistant" }]}
    >
      <div className="p-5 max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Workspace Console (8/12) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-accent-purple" />
            <h1 className="font-heading font-bold text-2xl text-white">Citizen Safety Copilot</h1>
          </div>
          <ChatWindow messages={messages} onSend={handleSend} />
        </div>

        {/* Suggestion Sidebar (4/12) */}
        <div className="lg:col-span-4">
          <PromptSuggestions mode="Citizen" onSelect={handleSend} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CitizenAssistant;
