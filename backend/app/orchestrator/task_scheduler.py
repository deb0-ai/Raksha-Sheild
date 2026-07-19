import logging
from typing import List, Union, Dict, Any
from app.orchestrator.context_manager import WorkflowContext

logger = logging.getLogger("raksha_shield.orchestrator.task_scheduler")

class TaskScheduler:
    @staticmethod
    def schedule_workflow(context: WorkflowContext) -> List[Union[str, List[str]]]:
        """
        Determines the execution graph plan based on the workflow context.
        Groups steps that must run sequentially, and lists sets of agents that
        can run in parallel to minimize overall latency.
        
        Planned Workflow:
        1. ComplaintAgent (Sequential - base validation)
        2. ScamDetectionAgent (Sequential - writes scam category & risk score)
        3. InvestigationAgent (Sequential - requires scam category context)
        4. KnowledgeGraphAgent (Sequential - syncs results to Neo4j)
        5. CounterfeitAgent (Conditional Sequential - runs only if attachments exist)
        6. Parallel Execution Group:
           - DashboardAgent
           - NotificationAgent
           - ReportAgent
           - AnalyticsAgent
        7. AuditAgent (Sequential - locks context audit details)
        """
        plan = []

        # 1. Base sequential steps
        plan.append("ComplaintAgent")
        plan.append("ScamDetectionAgent")
        plan.append("InvestigationAgent")
        plan.append("KnowledgeGraphAgent")

        # 2. Conditional Counterfeit Step
        # Check context if banknote image scanning is required
        has_note_image = context.get("has_note_image", False)
        if has_note_image:
            plan.append("CounterfeitAgent")
            logger.info("Counterfeit note image detected. Scheduling CounterfeitAgent.")

        # 3. Parallel analytics and notification updates
        parallel_group = [
            "DashboardAgent",
            "NotificationAgent",
            "ReportAgent",
            "AnalyticsAgent"
        ]
        plan.append(parallel_group)

        # 4. Final logging audit
        plan.append("AuditAgent")

        logger.info(f"Generated workflow execution plan: {plan}")
        return plan
