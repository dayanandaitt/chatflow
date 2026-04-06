import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setUser, setRoom } from "../features/chat/chatSlice";
import { useDispatch} from "react-redux";
import { useLocation } from "react-router-dom";


function JoinRoom(){
    const [user, setUserInput] = useState("");
    const [room, setRoomInput] = useState("");

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const location = useLocation();
    const error = location.state?.error;

    const handleJoin = () => {
        if (!user || !room) return;

        sessionStorage.setItem("user", user)
        sessionStorage.setItem("room", room)

        dispatch(setUser(user));
        dispatch(setRoom(room));

        navigate("/chat");
    }

    return(
        <div className="join-container">
            <div className="join-card">
            <h2 className="join-title">Join Chat</h2>

            {error && <div className="error-box">{error}</div>}
            <input
                className="join-input"
                    placeholder="Username"
                    value={user}
                    onChange={(e) => {setUserInput(e.target.value)
                    navigate("/", {replace : true});
                    }}
                />

            <input
                className="join-input" 
                placeholder="Room"
                value={room}
                onChange={(e) => setRoomInput(e.target.value)}
            />

            <button className="join-button" onClick={handleJoin}>Join</button>
            </div>
        </div>
    );
}

export default JoinRoom;