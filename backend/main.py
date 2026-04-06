from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from websocket.manager import ConnectionManger
import time
import json

app = FastAPI()
manager = ConnectionManger()

@app.get("/")
def home():
    return {"message" : "Server is running"}

@app.get("/ws")
def ws_info():
    return {"message": "Use WebSocket, not HTTP"}

@app.websocket("/ws")
async def websocket_endpoint(websocket : WebSocket):
    await websocket.accept()
    try:
        data = await websocket.receive_text()
        join_data = json.loads(data)
    except:
        await websocket.close()
        return
    
    user = join_data["user"]
    room = join_data["room"]
    
    if not user or not room:
        await websocket.close();
        return
    
    connected = await manager.connect(websocket, room, user)
    if not connected:
        return
    
    await manager.broadcast_users(room)
    
    try:
        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
            except:
                continue
            
            if message.get("type") == "delete":
                await manager.broadcast(
                    json.dumps({
                        "type" : "delete",
                        "id" :message.get("id")
                    }),
                    room
                )
                continue
            
            text = message.get("message")
            if not text:
                continue
            
            
            await manager.broadcast(
                json.dumps({
                    "type" : "message",
                    "id" : message.get("id"),
                    "user": user,
                    "message": text,
                    "room" : room,
                    "timestamp" : int(time.time() * 1000)
                }),
                room
            )
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast_users(room)
    

        
        

