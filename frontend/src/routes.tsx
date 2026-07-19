/**
 * routes.tsx — Raksha Shield
 * Central routing configuration with:
 * - Lazy loading for all pages
 * - ProtectedRoute guard (JWT + role check)
 * - Auth flow routes (/login, /register, /forgot-password, etc.)
 * - Citizen portal routes (/citizen/*)
 * - Police dashboard routes (/dashboard/police, etc.)
 * - 404 + 403 catch-all pages
 */
import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from "react-router-dom";
import { Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Page Lazy Imports ────────────────────────────────────────────────────────

// Public
const LandingPage    = lazy(() => import("@/pages/Landing/ShowcasePage"));
const NotFoundPage   = lazy(() => import("@/pages/NotFoundPage"));
const Unauthorized   = lazy(() => import("@/pages/Auth/Unauthorized"));

// Auth
const Login          = lazy(() => import("@/pages/Auth/Login"));
const Register       = lazy(() => import("@/pages/Auth/Register"));
const ForgotPassword = lazy(() => import("@/pages/Auth/ForgotPassword"));
const VerifyOTP      = lazy(() => import("@/pages/Auth/VerifyOTP"));
const ResetPassword  = lazy(() => import("@/pages/Auth/ResetPassword"));
const VerifyEmail    = lazy(() => import("@/pages/Auth/VerifyEmail"));

// Citizen Portal
const CitizenDashboard     = lazy(() => import("@/pages/Citizen/Dashboard"));
const NewComplaint         = lazy(() => import("@/pages/Citizen/NewComplaint"));
const ComplaintHistory     = lazy(() => import("@/pages/Citizen/ComplaintHistory"));
const CitizenComplaintDetails = lazy(() => import("@/pages/Citizen/ComplaintDetails"));
const ComplaintStatus      = lazy(() => import("@/pages/Citizen/ComplaintStatus"));
const ScamChecker          = lazy(() => import("@/pages/Citizen/ScamChecker"));
const CounterfeitScanner   = lazy(() => import("@/pages/Citizen/CounterfeitScanner"));
const EmergencyHelp        = lazy(() => import("@/pages/Citizen/EmergencyHelp"));
const SafetyTips           = lazy(() => import("@/pages/Citizen/SafetyTips"));
const CitizenProfile       = lazy(() => import("@/pages/Citizen/Profile"));

// Police Pages
const PoliceDashboard      = lazy(() => import("@/pages/Police/Dashboard"));
const PoliceCases          = lazy(() => import("@/pages/Police/Cases"));
const PoliceCaseDetails    = lazy(() => import("@/pages/Police/CaseDetails"));
const PoliceLiveAlerts     = lazy(() => import("@/pages/Police/LiveAlerts"));
const PoliceInvestigation  = lazy(() => import("@/pages/Police/Investigation"));
const PoliceFraudGraph     = lazy(() => import("@/pages/Police/FraudGraph"));
const PoliceHeatmap        = lazy(() => import("@/pages/Police/Heatmap"));
const PoliceCounterfeit    = lazy(() => import("@/pages/Police/CounterfeitCases"));
const PoliceAIInvestigation = lazy(() => import("@/pages/Police/AIInvestigation"));
const PoliceReports        = lazy(() => import("@/pages/Police/Reports"));
const PoliceOfficers       = lazy(() => import("@/pages/Police/OfficerPerformance"));
const PolicePrediction     = lazy(() => import("@/pages/Police/Prediction"));
const PoliceOrchestrator   = lazy(() => import("@/pages/Police/Orchestrator"));

// Admin Pages
const AdminDashboard      = lazy(() => import("@/pages/Admin/Dashboard"));
const AdminUsers          = lazy(() => import("@/pages/Admin/Users"));
const AdminRoles          = lazy(() => import("@/pages/Admin/Roles"));
const AdminDepartments    = lazy(() => import("@/pages/Admin/Departments"));
const AdminSystemHealth    = lazy(() => import("@/pages/Admin/SystemHealth"));
const AdminAnalytics      = lazy(() => import("@/pages/Admin/Analytics"));
const AdminThreatCenter    = lazy(() => import("@/pages/Admin/ThreatCenter"));
const AdminFraudNetworks  = lazy(() => import("@/pages/Admin/FraudNetworks"));
const AdminPredictions    = lazy(() => import("@/pages/Admin/Predictions"));
const AdminReports        = lazy(() => import("@/pages/Admin/Reports"));
const AdminAuditLogs      = lazy(() => import("@/pages/Admin/AuditLogs"));
const AdminSettings        = lazy(() => import("@/pages/Admin/Settings"));
const AdminAIModels        = lazy(() => import("@/pages/Admin/AIModels"));

// Complaint Pages
const CreateComplaint      = lazy(() => import("@/pages/Complaint/CreateComplaint"));
const ComplaintList        = lazy(() => import("@/pages/Complaint/ComplaintList"));
const ComplaintDetails     = lazy(() => import("@/pages/Complaint/ComplaintDetails"));
const EditComplaint        = lazy(() => import("@/pages/Complaint/EditComplaint"));
const EvidenceCenter       = lazy(() => import("@/pages/Complaint/EvidenceCenter"));
const CaseTimeline         = lazy(() => import("@/pages/Complaint/CaseTimeline"));
const AssignOfficer        = lazy(() => import("@/pages/Complaint/AssignOfficer"));
const StatusTracker        = lazy(() => import("@/pages/Complaint/StatusTracker"));
const CaseNotes            = lazy(() => import("@/pages/Complaint/CaseNotes"));
const CommunicationCenter  = lazy(() => import("@/pages/Complaint/CommunicationCenter"));

// AI Intelligence Pages
const AIScamAnalyzer      = lazy(() => import("@/pages/AI/ScamAnalyzer"));
const AIAnalysisHistory    = lazy(() => import("@/pages/AI/AnalysisHistory"));
const AIThreatLibrary      = lazy(() => import("@/pages/AI/ThreatLibrary"));
const AILiveScanner        = lazy(() => import("@/pages/AI/LiveScanner"));
const AIPatternExplorer    = lazy(() => import("@/pages/AI/PatternExplorer"));
const AIModelInsights      = lazy(() => import("@/pages/AI/ModelInsights"));

// AI Investigation Pages
const InvDashboard        = lazy(() => import("@/pages/Investigation/Dashboard"));
const InvCaseWorkspace    = lazy(() => import("@/pages/Investigation/CaseWorkspace"));
const InvEvidenceCenter   = lazy(() => import("@/pages/Investigation/EvidenceCenter"));
const InvTimeline         = lazy(() => import("@/pages/Investigation/Timeline"));
const InvEntityExplorer   = lazy(() => import("@/pages/Investigation/EntityExplorer"));
const InvRelatedCases     = lazy(() => import("@/pages/Investigation/RelatedCases"));
const InvDigitalForensics = lazy(() => import("@/pages/Investigation/DigitalForensics"));
const InvAISummary        = lazy(() => import("@/pages/Investigation/AISummary"));
const InvReportBuilder    = lazy(() => import("@/pages/Investigation/ReportBuilder"));

// Fraud Graph Pages
const GraphDashboard      = lazy(() => import("@/pages/FraudGraph/Dashboard"));
const GraphNetworkExplorer = lazy(() => import("@/pages/FraudGraph/NetworkExplorer"));
const GraphEntityProfile  = lazy(() => import("@/pages/FraudGraph/EntityProfile"));
const GraphTimelineGraph  = lazy(() => import("@/pages/FraudGraph/TimelineGraph"));
const GraphRelationshipAnalysis = lazy(() => import("@/pages/FraudGraph/RelationshipAnalysis"));
const GraphFraudClusters  = lazy(() => import("@/pages/FraudGraph/FraudClusters"));
const GraphInvestigationWorkspace = lazy(() => import("@/pages/FraudGraph/InvestigationWorkspace"));

// GIS Pages
const GISDashboard        = lazy(() => import("@/pages/GIS/Dashboard"));
const GISNationalHeatmap  = lazy(() => import("@/pages/GIS/NationalHeatmap"));
const GISCityExplorer     = lazy(() => import("@/pages/GIS/CityExplorer"));
const GISThreatForecast   = lazy(() => import("@/pages/GIS/ThreatForecast"));
const GISIncidentPlayback = lazy(() => import("@/pages/GIS/IncidentPlayback"));
const GISResourceDeployment = lazy(() => import("@/pages/GIS/ResourceDeployment"));
const GISSafeZoneAnalysis = lazy(() => import("@/pages/GIS/SafeZoneAnalysis"));
const GISPredictionMap    = lazy(() => import("@/pages/GIS/PredictionMap"));

// AI Copilot Pages
const CopilotDashboard    = lazy(() => import("@/pages/Copilot/Dashboard"));
const CopilotCitizenAssistant = lazy(() => import("@/pages/Copilot/CitizenAssistant"));
const CopilotPoliceAssistant = lazy(() => import("@/pages/Copilot/PoliceAssistant"));
const CopilotCaseAssistant = lazy(() => import("@/pages/Copilot/CaseAssistant"));
const CopilotKnowledgeBase = lazy(() => import("@/pages/Copilot/KnowledgeBase"));
const CopilotConversationHistory = lazy(() => import("@/pages/Copilot/ConversationHistory"));
const CopilotPromptLibrary = lazy(() => import("@/pages/Copilot/PromptLibrary"));

// Analytics Pages
const AnalyticsDashboard  = lazy(() => import("@/pages/Analytics/Dashboard"));
const AnalyticsExecutiveOverview = lazy(() => import("@/pages/Analytics/ExecutiveOverview"));
const AnalyticsFraudTrends = lazy(() => import("@/pages/Analytics/FraudTrends"));
const AnalyticsPredictiveAnalytics = lazy(() => import("@/pages/Analytics/PredictiveAnalytics"));
const AnalyticsOfficerPerformance = lazy(() => import("@/pages/Analytics/OfficerPerformance"));
const AnalyticsDepartmentAnalytics = lazy(() => import("@/pages/Analytics/DepartmentAnalytics"));
const AnalyticsFinancialLoss = lazy(() => import("@/pages/Analytics/FinancialLoss"));
const AnalyticsResourcePlanning = lazy(() => import("@/pages/Analytics/ResourcePlanning"));
const AnalyticsAIModelPerformance = lazy(() => import("@/pages/Analytics/AIModelPerformance"));
const AnalyticsNationalComparison = lazy(() => import("@/pages/Analytics/NationalComparison"));
const AnalyticsKPIDashboard = lazy(() => import("@/pages/Analytics/KPIDashboard"));

// Evidence Vault Pages
const EvDashboard         = lazy(() => import("@/pages/Evidence/Dashboard"));
const EvEvidenceVault     = lazy(() => import("@/pages/Evidence/EvidenceVault"));
const EvReportCenter      = lazy(() => import("@/pages/Evidence/ReportCenter"));
const EvCaseDocumentation = lazy(() => import("@/pages/Evidence/CaseDocumentation"));
const EvChainOfCustody    = lazy(() => import("@/pages/Evidence/ChainOfCustody"));
const EvAuditLogs         = lazy(() => import("@/pages/Evidence/AuditLogs"));
const EvTemplates         = lazy(() => import("@/pages/Evidence/Templates"));
const EvApprovalWorkflow  = lazy(() => import("@/pages/Evidence/ApprovalWorkflow"));

// War Room Pages
const WRDashboard         = lazy(() => import("@/pages/WarRoom/Dashboard"));
const WRIncidentRoom      = lazy(() => import("@/pages/WarRoom/IncidentRoom"));
const WRLiveFeed          = lazy(() => import("@/pages/WarRoom/LiveFeed"));
const WRNotifications     = lazy(() => import("@/pages/WarRoom/Notifications"));
const WRTeamCollaboration = lazy(() => import("@/pages/WarRoom/TeamCollaboration"));
const WRTaskBoard         = lazy(() => import("@/pages/WarRoom/TaskBoard"));
const WRSharedEvidence    = lazy(() => import("@/pages/WarRoom/SharedEvidence"));
const WRVideoConference   = lazy(() => import("@/pages/WarRoom/VideoConference"));
const WRIncidentTimeline  = lazy(() => import("@/pages/WarRoom/IncidentTimeline"));

// ─── Page Loader ──────────────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="fixed inset-0 bg-[#081120] flex flex-col items-center justify-center gap-4 z-50">
    <div className="relative w-12 h-12">
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent-cyan border-r-accent-blue animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Shield size={18} className="text-accent-cyan" />
      </div>
    </div>
    <p className="text-slate-500 text-sm font-medium animate-pulse">Loading…</p>
  </div>
);

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

// ─── Route Guards ─────────────────────────────────────────────────────────────

/** Redirects logged-in users away from auth pages */
const PublicRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (isAuthenticated && user) {
    return <Navigate to={user.role === "Citizen" ? "/citizen/dashboard" : user.role === "Police" ? "/dashboard/police" : "/dashboard/admin"} replace />;
  }
  return <Wrap><Outlet /></Wrap>;
};

/** Requires authentication. Optional role whitelist. */
const ProtectedRoute = ({
  allowedRoles,
}: {
  allowedRoles?: Array<"Citizen" | "Police" | "Admin">;
}) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: window.location.pathname }} replace />;
  }
  if (allowedRoles && user && !allowedRoles.includes(user.role as "Citizen" | "Police" | "Admin")) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Wrap><Outlet /></Wrap>;
};

// ─── Placeholder page for future steps ───────────────────────────────────────
const ComingSoon = ({ name }: { name: string }) => (
  <div className="min-h-screen bg-[#081120] flex items-center justify-center">
    <div className="text-center glass-panel rounded-3xl p-10 border border-white/8">
      <Shield size={32} className="text-accent-cyan mx-auto mb-4" />
      <p className="text-white font-heading font-bold text-lg">{name}</p>
      <p className="text-slate-500 text-sm mt-2">Coming in the next build step</p>
    </div>
  </div>
);

// ─── Router ───────────────────────────────────────────────────────────────────
const router = createBrowserRouter([
  // ── Landing Page ──
  {
    path: "/",
    element: <Wrap><LandingPage /></Wrap>,
  },

  // ── Auth Pages (public — redirects if logged in) ──
  {
    element: <PublicRoute />,
    children: [
      { path: "/login",            element: <Login /> },
      { path: "/register",         element: <Register /> },
      { path: "/forgot-password",  element: <ForgotPassword /> },
      { path: "/verify-otp",       element: <VerifyOTP /> },
      { path: "/reset-password",   element: <ResetPassword /> },
      { path: "/verify-email",     element: <VerifyEmail /> },
    ],
  },

  // ── Citizen Portal ──
  {
    element: <ProtectedRoute allowedRoles={["Citizen"]} />,
    children: [
      { path: "/citizen/dashboard",              element: <CitizenDashboard /> },
      { path: "/citizen/complaints/new",         element: <NewComplaint /> },
      { path: "/citizen/complaints/history",     element: <ComplaintHistory /> },
      { path: "/citizen/complaints/status",      element: <ComplaintStatus /> },
      { path: "/citizen/complaints/:id",         element: <CitizenComplaintDetails /> },
      { path: "/citizen/scam-checker",           element: <AIScamAnalyzer /> },
      { path: "/citizen/counterfeit",            element: <CounterfeitScanner /> },
      { path: "/citizen/emergency",              element: <EmergencyHelp /> },
      { path: "/citizen/safety-tips",            element: <SafetyTips /> },
      { path: "/citizen/profile",                element: <CitizenProfile /> },
      { path: "/citizen/notifications",          element: <Wrap><ComingSoon name="Notifications" /></Wrap> },
      { path: "/citizen/settings",               element: <Wrap><ComingSoon name="Settings" /></Wrap> },
    ],
  },

  // ── Police / Admin Dashboard ──
  {
    element: <ProtectedRoute allowedRoles={["Police", "Admin"]} />,
    children: [
      { path: "/dashboard/police",                      element: <PoliceDashboard /> },
      { path: "/dashboard/police/cases",                element: <PoliceCases /> },
      { path: "/dashboard/police/cases/:id",            element: <PoliceCaseDetails /> },
      { path: "/dashboard/police/alerts",               element: <PoliceLiveAlerts /> },
      { path: "/dashboard/police/investigation",        element: <PoliceInvestigation /> },
      { path: "/dashboard/police/fraud-graph",          element: <PoliceFraudGraph /> },
      { path: "/dashboard/police/heatmap",              element: <PoliceHeatmap /> },
      { path: "/dashboard/police/counterfeit",          element: <PoliceCounterfeit /> },
      { path: "/dashboard/police/ai-investigation",     element: <PoliceAIInvestigation /> },
      { path: "/dashboard/police/reports",              element: <PoliceReports /> },
      { path: "/dashboard/police/officers",             element: <PoliceOfficers /> },
      { path: "/dashboard/police/prediction",           element: <PolicePrediction /> },
      { path: "/dashboard/police/orchestrator",         element: <PoliceOrchestrator /> },
      { path: "/dashboard/police/notifications",        element: <Wrap><ComingSoon name="Notifications" /></Wrap> },
      { path: "/dashboard/police/settings",             element: <Wrap><ComingSoon name="Settings" /></Wrap> },
    ],
  },

  // ── Admin Intelligence Command Center ──
  {
    element: <ProtectedRoute allowedRoles={["Admin", "Super Admin"]} />,
    children: [
      { path: "/dashboard/admin",                       element: <AdminDashboard /> },
      { path: "/dashboard/admin/analytics",             element: <AdminAnalytics /> },
      { path: "/dashboard/admin/threats",               element: <AdminThreatCenter /> },
      { path: "/dashboard/admin/fraud-networks",         element: <AdminFraudNetworks /> },
      { path: "/dashboard/admin/predictions",           element: <AdminPredictions /> },
      { path: "/dashboard/admin/users",                 element: <AdminUsers /> },
      { path: "/dashboard/admin/roles",                 element: <AdminRoles /> },
      { path: "/dashboard/admin/departments",           element: <AdminDepartments /> },
      { path: "/dashboard/admin/audit-logs",            element: <AdminAuditLogs /> },
      { path: "/dashboard/admin/ai-models",             element: <AdminAIModels /> },
      { path: "/dashboard/admin/system-health",         element: <AdminSystemHealth /> },
      { path: "/dashboard/admin/reports",               element: <AdminReports /> },
      { path: "/dashboard/admin/settings",              element: <AdminSettings /> },
    ],
  },

  // ── Complaint Lifecycle Portal ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/complaints/new",                        element: <CreateComplaint /> },
      { path: "/complaints/list",                       element: <ComplaintList /> },
      { path: "/complaints/:id",                        element: <ComplaintDetails /> },
      { path: "/complaints/:id/edit",                   element: <EditComplaint /> },
      { path: "/complaints/:id/evidence",               element: <EvidenceCenter /> },
      { path: "/complaints/:id/timeline",               element: <CaseTimeline /> },
      { path: "/complaints/:id/assign",                 element: <AssignOfficer /> },
      { path: "/complaints/:id/tracker",                element: <StatusTracker /> },
      { path: "/complaints/:id/notes",                  element: <CaseNotes /> },
      { path: "/complaints/:id/communication",          element: <CommunicationCenter /> },
    ],
  },

  // ── AI Intelligence Workspace ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/ai/scam-analyzer",                      element: <AIScamAnalyzer /> },
      { path: "/ai/history",                            element: <AIAnalysisHistory /> },
      { path: "/ai/threat-library",                     element: <AIThreatLibrary /> },
      { path: "/ai/live-scanner",                       element: <AILiveScanner /> },
      { path: "/ai/pattern-explorer",                   element: <AIPatternExplorer /> },
      { path: "/ai/model-insights",                     element: <AIModelInsights /> },
    ],
  },

  // ── AI Forensic Investigation Workspace ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/investigation/dashboard",               element: <InvDashboard /> },
      { path: "/investigation/workspace/:id",           element: <InvCaseWorkspace /> },
      { path: "/investigation/evidence/:id",            element: <InvEvidenceCenter /> },
      { path: "/investigation/timeline/:id",            element: <InvTimeline /> },
      { path: "/investigation/explorer/:id",            element: <InvEntityExplorer /> },
      { path: "/investigation/related/:id",             element: <InvRelatedCases /> },
      { path: "/investigation/forensics/:id",           element: <InvDigitalForensics /> },
      { path: "/investigation/summary/:id",             element: <InvAISummary /> },
      { path: "/investigation/report-builder/:id",      element: <InvReportBuilder /> },
    ],
  },

  // ── Fraud Knowledge Graph Module ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/fraud-graph/dashboard",                 element: <GraphDashboard /> },
      { path: "/fraud-graph/explorer",                  element: <GraphNetworkExplorer /> },
      { path: "/fraud-graph/profile/:id",               element: <GraphEntityProfile /> },
      { path: "/fraud-graph/timeline/:id",              element: <GraphTimelineGraph /> },
      { path: "/fraud-graph/analysis",                  element: <GraphRelationshipAnalysis /> },
      { path: "/fraud-graph/clusters",                  element: <GraphFraudClusters /> },
      { path: "/fraud-graph/workspace/:id",             element: <GraphInvestigationWorkspace /> },
    ],
  },

  // ── Geospatial Threat Map Module ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/gis/dashboard",                         element: <GISDashboard /> },
      { path: "/gis/heatmap",                           element: <GISNationalHeatmap /> },
      { path: "/gis/city-explorer",                     element: <GISCityExplorer /> },
      { path: "/gis/forecast",                          element: <GISThreatForecast /> },
      { path: "/gis/playback",                          element: <GISIncidentPlayback /> },
      { path: "/gis/resource-deployment",               element: <GISResourceDeployment /> },
      { path: "/gis/safe-zones",                        element: <GISSafeZoneAnalysis /> },
      { path: "/gis/prediction-map",                    element: <GISPredictionMap /> },
    ],
  },

  // ── AI Copilot Assistant Module ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/copilot/dashboard",                     element: <CopilotDashboard /> },
      { path: "/copilot/citizen",                       element: <CopilotCitizenAssistant /> },
      { path: "/copilot/police",                        element: <CopilotPoliceAssistant /> },
      { path: "/copilot/case/:id",                      element: <CopilotCaseAssistant /> },
      { path: "/copilot/knowledge-base",                element: <CopilotKnowledgeBase /> },
      { path: "/copilot/history",                       element: <CopilotConversationHistory /> },
      { path: "/copilot/prompts",                       element: <CopilotPromptLibrary /> },
    ],
  },

  // ── Executive Analytics & BI Module ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/analytics/dashboard",                   element: <AnalyticsDashboard /> },
      { path: "/analytics/executive-overview",          element: <AnalyticsExecutiveOverview /> },
      { path: "/analytics/trends",                      element: <AnalyticsFraudTrends /> },
      { path: "/analytics/predictions",                 element: <AnalyticsPredictiveAnalytics /> },
      { path: "/analytics/officer-performance",          element: <AnalyticsOfficerPerformance /> },
      { path: "/analytics/department-performance",       element: <AnalyticsDepartmentAnalytics /> },
      { path: "/analytics/financial-loss",              element: <AnalyticsFinancialLoss /> },
      { path: "/analytics/resource-planning",           element: <AnalyticsResourcePlanning /> },
      { path: "/analytics/model-performance",           element: <AnalyticsAIModelPerformance /> },
      { path: "/analytics/national-comparison",          element: <AnalyticsNationalComparison /> },
      { path: "/analytics/kpis",                        element: <AnalyticsKPIDashboard /> },
    ],
  },

  // ── Digital Evidence Vault Module ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/evidence/dashboard",                    element: <EvDashboard /> },
      { path: "/evidence/vault/:id",                    element: <EvEvidenceVault /> },
      { path: "/evidence/report-center",                element: <EvReportCenter /> },
      { path: "/evidence/case-docs/:id",                element: <EvCaseDocumentation /> },
      { path: "/evidence/custody/:id",                  element: <EvChainOfCustody /> },
      { path: "/evidence/audit-logs",                   element: <EvAuditLogs /> },
      { path: "/evidence/templates",                    element: <EvTemplates /> },
      { path: "/evidence/approvals",                    element: <EvApprovalWorkflow /> },
    ],
  },

  // ── Incident War Room & Collaboration Module ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/war-room/dashboard",                    element: <WRDashboard /> },
      { path: "/war-room/incident/:id",                 element: <WRIncidentRoom /> },
      { path: "/war-room/live-feed",                    element: <WRLiveFeed /> },
      { path: "/war-room/notifications",                element: <WRNotifications /> },
      { path: "/war-room/collaboration",                element: <WRTeamCollaboration /> },
      { path: "/war-room/tasks",                        element: <WRTaskBoard /> },
      { path: "/war-room/shared-evidence",              element: <WRSharedEvidence /> },
      { path: "/war-room/video",                        element: <WRVideoConference /> },
      { path: "/war-room/timeline",                     element: <WRIncidentTimeline /> },
    ],
  },

  // ── Shared authenticated routes ──
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/chatbot", element: <Wrap><ComingSoon name="AI Assistant" /></Wrap> },
    ],
  },

  // ── Redirect legacy /dashboard/citizen → citizen portal ──
  { path: "/dashboard/citizen", element: <Navigate to="/citizen/dashboard" replace /> },

  // ── Special pages ──
  { path: "/unauthorized", element: <Wrap><Unauthorized /></Wrap> },
  { path: "*",             element: <Wrap><NotFoundPage /></Wrap> },
]);

const AppRouter = () => <RouterProvider router={router} />;
export default AppRouter;
