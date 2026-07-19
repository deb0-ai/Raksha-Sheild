from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, status, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.repositories.user_repository import UserRepository
from app.utils.jwt import verify_token
from app.services.websocket_manager import websocket_manager
import logging

logger = logging.getLogger("raksha_shield.api.v1.routers.websocket")

router = APIRouter(prefix="/ws", tags=["Realtime Communication"])

@router.websocket("/notifications")
async def websocket_notifications(
    websocket: WebSocket,
    token: str = Query(..., description="JWT Bearer token required for authentication"),
    db: Session = Depends(get_db)
):
    """
    WebSocket endpoint for real-time cyber threats alerts.
    Authenticates clients using JWT token passed in Query parameters (e.g. ?token=JWT).
    Checks user active status, registers them in WebSocketManager, and echoes pings.
    """
    # 1. Authenticate JWT token from query string
    try:
        payload = verify_token(token)
    except Exception as e:
        logger.warning(f"WebSocket token verification encountered error: {str(e)}")
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    if not payload:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        logger.warning("Rejected WebSocket handshake: Invalid JWT token.")
        return

    email = payload.sub
    user_repo = UserRepository(db)
    user = user_repo.get_by_email(email)
    
    if not user or not user.is_active:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        logger.warning(f"Rejected WebSocket handshake: Active user not found for sub '{email}'.")
        return

    # 2. Register active socket connection
    await websocket_manager.connect(websocket, user.id, user.role)

    # 3. Main client message handling loop
    try:
        while True:
            # Listen to text frame
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
            else:
                await websocket.send_json({
                    "event": "acknowledge",
                    "data": f"Received: {data}"
                })
    except WebSocketDisconnect:
        logger.info(f"WebSocket client disconnected: User {user.id}")
        await websocket_manager.disconnect(user.id)
    except Exception as e:
        logger.error(f"WebSocket error for user {user.id}: {str(e)}")
        await websocket_manager.disconnect(user.id)
