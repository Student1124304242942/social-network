import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AccountFirebase } from "../../interfasec/forFirebase/auth";
import { GameApi } from "../../../firebase";

interface GameState {
    fetchedUser: AccountFirebase | null
}

const initialState:GameState = {
    fetchedUser: null
}

export const getRandomPlayer = createAsyncThunk<AccountFirebase, void>(
    'fetch/randomPlayer',
    async () => {
        const fetchedUser = await GameApi.getRandomUser();
        if (!fetchedUser) {
            throw new Error("No user found");  
        }
        await GameApi.sendNotification({
            userId: fetchedUser.userId,  // Assuming fetchedUser has an id
            message: `${fetchedUser.name} call you on Dth`
        });
        return fetchedUser;
    }
);

export const DthSlice = createSlice({
    name: 'dth',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(getRandomPlayer.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.fetchedUser = action.payload
        })
    }
})

export default DthSlice.reducer;
export const DthActions = DthSlice.actions;
