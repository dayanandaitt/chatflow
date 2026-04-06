from fastapi import WebSocket
import json

class ConnectionManger:
    def __init__(self):
        self.rooms = {}
        self.users = {}
        self.connections = {}
        
    async def connect(self, websocket : WebSocket, room : str, user:str):
        
        if room not in self.rooms:
            self.rooms[room] = []
            self.users[room] = []
            
        for ws, (r, u) in list(self.connections.items()):
            if r == room and u == user:
                self.disconnect(ws)
            
        self.rooms[room].append(websocket)
        self.users[room].append(user)
        self.connections[websocket] = (room, user)
        
        return True

    def disconnect(self, websocket : WebSocket):
            if websocket not in self.connections:
                return
                
            room, user = self.connections[websocket]
            
            if room in self.rooms:
                if websocket in self.rooms[room]:
                    self.rooms[room].remove(websocket)

                if user in self.users.get(room, []):
                    self.users[room].remove(user)

                if not self.rooms[room]:
                    del self.rooms[room]
                    del self.users[room]
            del self.connections[websocket]
        
    async def broadcast(self, message, room):
        dead = []
        
        for connection in self.rooms.get(room, []):
            try:
                await connection.send_text(message)
                
            except:
                dead.append(connection)
                
        for conn in dead:
            self.disconnect(conn)
            
    async def broadcast_users(self, room):
        users = self.users.get(room, [])
        
        message = json.dumps({
            "type" : "users",
            "users" : users
        })
        
        for connection in self.rooms.get(room,[]):
            await connection.send_text(message)
            
    
