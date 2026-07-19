/**
 * DashboardLayout.tsx
 * Shared layout wrapper for ALL dashboard pages (Citizen + Police).
 * Eliminates repetitive Sidebar/TopNav/Footer in every page.
 */
import { type ReactNode } from "react";
import Sidebar from "./Sidebar";
import TopNavigation from "./TopNavigation";
import Footer from "./Footer";
import FloatingAIButton from "@/components/citizen/FloatingAIButton";
import CommandPalette from "@/components/common/CommandPalette";
import DemoModeControl from "@/components/common/DemoModeControl";
import { useAuth } from "@/context/AuthContext";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  breadcrumbs?: { label: string; path?: string }[];
  /** Hide the floating AI assistant button */
  hideFloatingAI?: boolean;
}

const DashboardLayout = ({
  children,
  title,
  breadcrumbs,
  hideFloatingAI = false,
}: DashboardLayoutProps) => {
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-[#081120] overflow-hidden">
      <CommandPalette />
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <TopNavigation title={title} breadcrumbs={breadcrumbs} />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {children}
        </main>
        <Footer />
      </div>
      {/* Floating AI assistant — only for Citizen and Police */}
      {!hideFloatingAI && user?.role !== "Admin" && (
        <FloatingAIButton />
      )}
      <DemoModeControl />
    </div>
  );
};

export default DashboardLayout;
