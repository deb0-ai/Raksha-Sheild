import asyncio
import logging
import random
from typing import Callable, Any, Dict

logger = logging.getLogger("raksha_shield.orchestrator.retry_manager")

class RetryManager:
    @staticmethod
    async def execute_with_retry(
        agent_name: str,
        coro_func: Callable[[], Any],
        max_retries: int = 3,
        base_delay: float = 0.5,
        max_delay: float = 5.0,
        on_retry_callback: Callable[[int, Exception], Any] = None
    ) -> Any:
        """
        Executes an asynchronous callable with exponential backoff retries.
        """
        attempt = 0
        while True:
            try:
                # Call coroutine
                return await coro_func()
            except Exception as e:
                attempt += 1
                if attempt > max_retries:
                    logger.error(f"Agent '{agent_name}' failed after {max_retries} retries. Raising error.")
                    raise e
                
                # Backoff delay = base_delay * 2^attempt + jitter
                delay = min(max_delay, base_delay * (2 ** (attempt - 1)))
                jitter = random.uniform(0.0, 0.3)
                final_delay = delay + jitter
                
                logger.warning(
                    f"Agent '{agent_name}' execution failed (Attempt {attempt}/{max_retries}). "
                    f"Retrying in {final_delay:.2f} seconds. Error: {str(e)}"
                )
                
                # Fire update hooks in between retries (e.g. increments retry count in PostgreSQL)
                if on_retry_callback:
                    try:
                        on_retry_callback(attempt, e)
                    except Exception as cb_err:
                        logger.error(f"Error in on_retry_callback for agent '{agent_name}': {str(cb_err)}")

                await asyncio.sleep(final_delay)
