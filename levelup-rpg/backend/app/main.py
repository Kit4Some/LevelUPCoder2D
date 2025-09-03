from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
from .database import engine, Base
from .routers import auth, game
from .models import models
from .models import game_models
from typing import Dict, List
import json


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="LevelUp Coder API",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176", "http://localhost:5177", "http://localhost:5178"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(game.router)


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_message(self, message: str, user_id: int):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                await connection.send_text(message)

    async def send_json(self, data: dict, user_id: int):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                await connection.send_json(data)


manager = ConnectionManager()


@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int):
    await manager.connect(websocket, user_id)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message["type"] == "coding_update":
                await manager.send_json({
                    "type": "xp_update",
                    "xp_gained": message.get("xp", 0),
                    "total_xp": message.get("total_xp", 0)
                }, user_id)
            
            elif message["type"] == "achievement_unlocked":
                await manager.send_json({
                    "type": "achievement",
                    "achievement": message.get("achievement", {})
                }, user_id)
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)


@app.get("/")
async def root():
    return {
        "message": "LevelUp Coder API",
        "version": "2.0.0",
        "features": [
            "Multi-language support (EN, KO, JA, ZH)",
            "Real-time coding XP tracking",
            "Dungeon system with challenges",
            "CTF and bug bounty modes",
            "Daily quests",
            "Avatar customization",
            "Shop system",
            "Git integration"
        ]
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)