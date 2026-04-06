import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../app/store";
import { useNavigate } from "react-router-dom";
import {useState, useEffect, useRef } from "react";
import { useWebsocket } from "../hooks/useWebSocket";
import { setUser, setRoom } from "../features/chat/chatSlice";

function ChatRoom() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { sendMessage, status, sendDelete} = useWebsocket();
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const { user, room, messages, users } = useSelector(
    (state: RootState) => state.chat
  );

  const [message, setMessage] = useState("");

  useEffect(() => {
  if (!user || !room) {
    const storedUser = sessionStorage.getItem("user");
    const storedRoom = sessionStorage.getItem("room");

    if (storedUser && storedRoom) {
      dispatch(setUser(storedUser));
      dispatch(setRoom(storedRoom));
    } else {
      navigate("/");
    }
  }
}, [user, room, dispatch, navigate]);

  const handleSend = () => {
    if(!message.trim()) return;
    if(status !== "connected"){
      console.log("Still connecting...");
      return;
    }
    sendMessage(message);
    setMessage("");
  };

  const handleDelete = (id: string) =>{
    sendDelete(id);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({behavior:"smooth"});
  },[messages]);

  return (
    <div className="chat-container">
      <div className="chat-top">
      <h2 className="room-name">Room: #{room}</h2>
      <h4 className="user-name">{user}</h4>
      <div className={`status ${status}`}>
               <span className="status-dot"></span>
               {status === "disconnected" ? "Reconnecting" : status}
      </div>
      {status !== "connected" && (
        <button className="reconnect-btn" onClick={() => window.location.reload()}>🔄</button>
      )}
      </div>
      <div className="online-users">
        <span className="online-title">Online</span>
            <div className="users-list">
                {users.map((u,i) => (
                  <span key = {i} className="users-pill">
                    <span className="dot" />
                      {u}
                  </span>
                ))
                }
            </div>
      </div>
      
      <div className="messages">
        {messages.map((msg, i) => {
          const isMe = msg.user === user;
          const prevMsg = messages[i - 1];
          const showName = !prevMsg || prevMsg.user !== msg.user;
          return (
            <div
              key={msg.id || msg.timestamp + i}
              className={`message ${isMe ? "right" : "left"}`}
            >
              <div className="bubble">
                {showName && (
                <div className="name">{msg.user}</div>
                )}

                <div>{msg.message}</div>

                <span className="time">
                 {msg.timestamp
                    ? new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
                </span>
                {isMe && (
                  <button className="delete-btn" onClick={() => handleDelete(msg.id)}>✖</button>
                )}
              </div>
            </div>
          );
        })}
        <div ref = {chatEndRef} />
      </div>

      <div className="chat-input">
        <input
          className="message-input"
          placeholder="Type message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if(e.key === "Enter"){
              handleSend();
            }
          }}
        />

        <button className="message-button" disabled={status !== "connected"} onClick={handleSend}>
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatRoom;