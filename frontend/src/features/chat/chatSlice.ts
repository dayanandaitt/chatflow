import {createSlice} from "@reduxjs/toolkit";
import type {PayloadAction} from "@reduxjs/toolkit";
import type {Message} from "./chatTypes";

type ChatState = {
  user: string;
  room: string;
  messages: Message[];
  users: string[];
};

const initialState: ChatState = {
  user: "",
  room: "",
  messages: [],
  users: []
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<string>) {
      state.user = action.payload;
    },
    setRoom(state, action: PayloadAction<string>) {
      state.room = action.payload;
    },
    setUsers(state, action: PayloadAction<string[]>){
      state.users = action.payload;
    },
    addMessage(state, action: PayloadAction<Message>) {
      state.messages.push(action.payload);
    },
    clearMessages(state) {
      state.messages = [];
    },
    deleteMessage(state, action: PayloadAction<string>){
      state.messages = state.messages.filter(
        (msg) => msg.id !== action.payload
      );
    }
  }
});

export const { setUser, setRoom, addMessage, clearMessages, setUsers, deleteMessage } = chatSlice.actions;
export default chatSlice.reducer;