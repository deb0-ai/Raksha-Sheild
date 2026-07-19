import logging
import uuid
import asyncio
from typing import Dict, Set, Any
from fastapi import WebSocket

logger = logging.getLogger("raksha_shield.services.websocket_manager")

class WebSocketManager:
    def __init__(self):
        # Maps user_id (UUID) -> WebSocket connection
        self.active_connections: Dict[uuid.UUID, WebSocket] = {}
        # Maps user_id (UUID) -> User role (String: Citizen, Police, Admin)
        self.user_roles: Dict[uuid.UUID, str] = {}
        # Lock to ensure thread-safe operations during connections modification
        self.lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket, user_id: uuid.UUID, role: str):
        """
        Accepts the connection, registers user_id and role to tracking maps.
        """
        await websocket.accept()
        async with self.lock:
            # Overwrite previous connection if user logs in from multiple locations
            if user_id in self.active_connections:
                try:
                    await self.active_connections[user_id].close(code=1000)
                except Exception:
                    pass
            self.active_connections[user_id] = websocket
            self.user_roles[user_id] = role
        logger.info(f"WebSocket client registered: User {user_id} (Role: {role}). Active count: {len(self.active_connections)}")

    async def disconnect(self, user_id: uuid.UUID):
        """
        Deregisters connection from tracking maps.
        """
        async with self.lock:
            if user_id in self.active_connections:
                del self.active_connections[user_id]
            if user_id in self.user_roles:
                del self.user_roles[user_id]
        logger.info(f"WebSocket client disconnected: User {user_id}. Active count: {len(self.active_connections)}")

    async def send_personal_message(self, message: dict, user_id: uuid.UUID) -> bool:
        """
        Sends private JSON message to a single user. Returns True if successful.
        """
        websocket = self.active_connections.get(user_id)
        if websocket:
            try:
                await websocket.send_json(message)
                return True
            except Exception as e:
                logger.warning(f"Error sending private message to User {user_id}: {str(e)}")
                await self.disconnect(user_id)
        return False

    async def send_role_message(self, message: dict, role: str):
        """
        Sends JSON message to all connected clients with a specific user role.
        """
        async with self.lock:
            targets = [uid for uid, r in self.user_roles.items() if r == role]
        
        for uid in targets:
            await self.send_personal_message(message, uid)

    async def broadcast(self, message: dict):
        """
        Sends JSON message to all currently connected clients.
        """
        async with self.lock:
            targets = list(self.active_connections.keys())

        for uid in targets:
            await self.send_personal_message(message, uid)

    async def start_heartbeat_loop(self, interval_seconds: int = 30):
        """
        Background task to perform ping/pong connection health checks.
        """
        while True:
            await asyncio.sleep(interval_seconds)
            async with self.lock:
                targets = list(self.active_connections.keys())
            
            for uid in targets:
                websocket = self.active_connections.get(uid)
                if websocket:
                    try:
                        # Send a ping frame to check if connection is active
                        await websocket.send_json({"event": "ping", "data": "heartbeat"})
                    except Exception as e:
                        logger.debug(f"Heartbeat failed for User {uid}. Pruning connection. Error: {str(e)}")
                        await self.disconnect(uid)

# Global Instance
websocket_manager = WebSocketManager()
