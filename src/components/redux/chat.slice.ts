import { GameApi } from "../../firebase";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { loadState } from "./storage";

interface ChatsForRedux   {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?:string
}

interface UserChat {
  homies: ChatsForRedux[];
  loading: boolean;
}

const initialState: UserChat = {
  homies: [],
  loading: false
};

 

export const fetChats = createAsyncThunk(
  'user/chats',
  async () => {
    try {
      const userId: string | undefined = loadState('USERID');
      if (userId) {
        const chats = await GameApi.getUserChats(userId);
        if (chats) {
          const chatsWithAvatars = await Promise.all(
            chats.map(async (chat) => {
              const id = chat.id.split('-').join('');
              const recipientId = id.replace(userId, '')
              const avatar = await GameApi.getAvatarByUserId(recipientId);
              const name = await GameApi.getUserIdentity(recipientId);
              return {
                id: chat.id,
                name: name,
                avatar: avatar,
                lastMessage: chat.lastMessage  
              };
            })
          );
          return chatsWithAvatars as ChatsForRedux[];
        }
      }
    } catch(error) {
      console.log(error);
    }
  }
);
export const deleteChat = createAsyncThunk(
  'delete/chat',
  async (chatId: string) => {
    try {
      await GameApi.deleteChat(chatId);
      return chatId;
    }catch(error){
      console.log(error);
    }
  }
);

const chatSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetChats.fulfilled, (state, action) => {
        if (action.payload) {
          state.homies = action.payload;
        }
      })
      .addCase(deleteChat.fulfilled, (state, action) => {
        if (action.payload) {
          state.homies = state.homies.filter(
            chat => chat.id !== action.payload
          );
        }
      });
  }
});

export const chatSliceActions = chatSlice.actions;
export default chatSlice.reducer;