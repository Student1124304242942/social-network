import { configureStore } from "@reduxjs/toolkit";
import userSlice from './auth.slice';
import profileSlice from './profile.slice';
import usersSlice from './users.slice';
import chatSlice from './chat.slice';
export const gameApp = configureStore({
    reducer: {
        user: userSlice,
        profile: profileSlice,
        users: usersSlice,
        chats: chatSlice
    }
});

export type RootState = ReturnType<typeof gameApp.getState>;
export type AppDispatch = typeof gameApp.dispatch