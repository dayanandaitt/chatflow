import { useCallback, useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../app/store";
import { addMessage, setUsers, deleteMessage } from "../features/chat/chatSlice";
import { useNavigate } from "react-router-dom";


export const useWebsocket = () => {
    const ws = useRef<WebSocket | null>(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const retryCount = useRef(0);
    const reconnectTimeout = useRef<number | null>(null);
    const MAX_RETRIES = 5;

    const {user, room} = useSelector((state: RootState) => state.chat);
    type Status = "connecting" | "connected" | "disconnected" | "offline";
    const[status, setStatus] = useState<Status>("connecting")

    const shouldReconnect = useRef(true);
    const hasConnected = useRef(false);

    const connect = useCallback(() => {
            if(!user || !room) return;

            ws.current = new WebSocket("ws://localhost:8000/ws");
            setStatus("connecting");

            setTimeout(() => {
                if(ws.current?.readyState !== WebSocket.OPEN){
                    setStatus("disconnected")
                }
            }, 3000);

            ws.current.onopen = () => {
                console.log("websocket Connected");

                retryCount.current = 0;
                hasConnected.current = true;
                setStatus("connected");

                ws.current?.send(
                    JSON.stringify({
                        user,
                        room
                    })
                );
            };

             ws.current.onmessage = (e) => {
                let data;

                try{
                    data = JSON.parse(e.data);
                } catch{
                    console.error("Invalid JSON");
                    return;
                }

                if(data.type === "error"){
                    if(status === "connected") return;

                    sessionStorage.removeItem("user");
                    sessionStorage.removeItem("room");
                    navigate("/", {state: {error: data.message}});
                    return;
                }

                if(data.type === "delete"){
                    dispatch(deleteMessage(data.id))
                    return;
                }

                if(data.type === "users"){
                    dispatch(setUsers(data.users));
                    return;
                }
                if(data.type === "message" || "data.message"){
                    dispatch(addMessage(data));
                    console.log("Ws data:", data);
                    return;
                }
            }
        
            ws.current.onclose = () => {
                console.log("websocket Disconnected");
                setStatus(navigator.onLine ? "disconnected" : "offline");

                if(!shouldReconnect.current) return;
                if(hasConnected.current && retryCount.current === 0) return;

                if(retryCount.current < MAX_RETRIES){
                    retryCount.current++;

                    reconnectTimeout.current = window.setTimeout(() => {
                        console.log("Reconnecting...", retryCount.current);
                            connect();
                    }, 2000);
                } else{
                    console.log("Maxretries reached");
                }
            };
    }, [user, room, dispatch, navigate]);
    useEffect(() => {
        if(!user || !room) return;

        shouldReconnect.current = true;

        if (ws.current) {
            ws.current.close();
            ws.current = null;
        }

        connect();

        return () => {
            shouldReconnect.current = false;
            ws.current?.close();

            if(reconnectTimeout.current){
                clearTimeout(reconnectTimeout.current)
            }
            hasConnected.current = false;
        };
    }, [user, room, connect]);

    const sendMessage = (message : string) => {
      if(!message.trim()) return; 

      
      if(ws.current && ws.current.readyState === WebSocket.OPEN){
        const msg = {
        id: Date.now().toString(),
        message
        }
        ws.current?.send(
            JSON.stringify((msg))
        );
      } else {
        console.log("Websocket not connected")
      }
    };
    const sendDelete = (id : string) => {
        if(ws.current && ws.current.readyState === WebSocket.OPEN){
            ws.current.send(
                JSON.stringify({
                    type: "delete",
                    id,
                })
            );
        } else{
            console.log("Websockert not Connected")
        }
    };
    return {sendMessage, status, sendDelete};
}