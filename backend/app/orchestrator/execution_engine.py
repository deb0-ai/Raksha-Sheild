import asyncio
import logging
import time
import uuid
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.orchestrator.agent_registry import agent_registry
from app.orchestrator.context_manager import WorkflowContext
from app.orchestrator.task_scheduler import TaskScheduler
from app.orchestrator.retry_manager import RetryManager
from app.orchestrator.execution_history import ExecutionHistoryLogger

logger = logging.getLogger("raksha_shield.orchestrator.execution_engine")

class WorkflowExecutionEngine:
    def __init__(self):
        # Tracks active workflow tasks: workflow_id (UUID) -> asyncio.Task
        self.active_tasks: Dict[uuid.UUID, asyncio.Task] = {}
        self.lock = asyncio.Lock()

    async def run_workflow(
        self,
        workflow_id: uuid.UUID,
        complaint_id: uuid.UUID,
        db: Session,
        initial_context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Coordinates the execution of the entire multi-agent workflow.
        Ensures execution history logs, retry loops, timeouts, and parallel actions.
        """
        context = WorkflowContext(workflow_id, complaint_id, initial_context)
        
        # 1. Generate execution plan
        steps = TaskScheduler.schedule_workflow(context)

        # 2. Register task for cancellation support
        current_task = asyncio.current_task()
        async with self.lock:
            self.active_tasks[workflow_id] = current_task

        try:
            ExecutionHistoryLogger.update_workflow_status(workflow_id, "In Progress", db)
            
            for step in steps:
                # Enforce safety check: verify task wasn't cancelled in between steps
                if current_task.cancelled():
                    raise asyncio.CancelledError()

                if isinstance(step, list):
                    # Execute agents in parallel
                    logger.info(f"Executing parallel steps: {step}")
                    await asyncio.gather(
                        *[self._execute_agent_with_logging(agent_name, workflow_id, context, db) for agent_name in step]
                    )
                else:
                    # Execute agent sequentially
                    logger.info(f"Executing sequential step: {step}")
                    await self._execute_agent_with_logging(step, workflow_id, context, db)

            # Workflow completed successfully
            ExecutionHistoryLogger.update_workflow_status(workflow_id, "Completed", db)
            logger.info(f"Workflow execution {workflow_id} completed successfully.")

        except asyncio.CancelledError:
            ExecutionHistoryLogger.update_workflow_status(workflow_id, "Cancelled", db)
            logger.warning(f"Workflow execution {workflow_id} was cancelled.")
            raise

        except Exception as e:
            ExecutionHistoryLogger.update_workflow_status(workflow_id, "Failed", db)
            logger.error(f"Workflow execution {workflow_id} failed. Error: {str(e)}")
            raise e

        finally:
            async with self.lock:
                if workflow_id in self.active_tasks:
                    del self.active_tasks[workflow_id]

        return context.to_dict()

    async def _execute_agent_with_logging(
        self,
        agent_name: str,
        workflow_id: uuid.UUID,
        context: WorkflowContext,
        db: Session
    ):
        """
        Wraps the execution of a single agent with logs, timings, and retries.
        """
        agent = agent_registry.get_agent(agent_name)
        if not agent:
            raise ValueError(f"Agent '{agent_name}' is not registered in the system.")

        # Log start in PostgreSQL
        log_id = ExecutionHistoryLogger.start_agent_log(workflow_id, agent_name, db)
        start_time = time.time()
        
        # Enforce execution timeout (max 45s per agent)
        agent_timeout = 45.0

        async def run_agent_action():
            # Inject copy of context dictionary to prevent side effects in retry runs
            return await agent.execute(context.to_dict(), db)

        try:
            # Execute within retry manager
            logger.debug(f"Invoking Agent '{agent_name}' with retry guard.")
            outputs = await asyncio.wait_for(
                RetryManager.execute_with_retry(
                    agent_name=agent_name,
                    coro_func=run_agent_action,
                    max_retries=3,
                    on_retry_callback=lambda attempt, err: ExecutionHistoryLogger.update_agent_retry(log_id, attempt, db)
                ),
                timeout=agent_timeout
            )
            
            # Record success metrics
            elapsed_ms = (time.time() - start_time) * 1000.0
            ExecutionHistoryLogger.complete_agent_log(log_id, elapsed_ms, db)
            
            # Merge outputs into shared context
            if outputs and isinstance(outputs, dict):
                context.update(outputs)
                logger.debug(f"Merged output from agent '{agent_name}' into context.")

        except Exception as e:
            elapsed_ms = (time.time() - start_time) * 1000.0
            ExecutionHistoryLogger.fail_agent_log(log_id, str(e), elapsed_ms, db)
            logger.error(f"Agent '{agent_name}' execution encountered error: {str(e)}")
            raise e

    async def cancel_workflow(self, workflow_id: uuid.UUID, db: Session) -> bool:
        """
        Cancels an actively running workflow task. Returns True if cancelled successfully.
        """
        async with self.lock:
            task = self.active_tasks.get(workflow_id)
        
        if task and not task.done():
            task.cancel()
            # Immediately update status to Cancelled in DB
            ExecutionHistoryLogger.update_workflow_status(workflow_id, "Cancelled", db)
            return True
        return False

# Global single execution engine
execution_engine = WorkflowExecutionEngine()
