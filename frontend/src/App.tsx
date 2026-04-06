import { BrowserRouter, Routes, Route } from "react-router-dom";
import JoinRoom from "./pages/JoinRoom";
import ChatRoom from "./pages/ChatRoom";
import "./styles/global.css";
import Header from "./components/Header";

function App(){
  return (
    <BrowserRouter>
    <Header />
          <Routes>
            <Route path="/" element={<JoinRoom />} />
            <Route path="/chat" element={<ChatRoom />} />
          </Routes>
    </BrowserRouter>
  );
}

export default App;