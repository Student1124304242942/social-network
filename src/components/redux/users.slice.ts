import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AccountFirebase, ExtendedBuildCharacter } from "../interfasec/forFirebase/auth";
import { loadState } from "./storage";
import { GameApi } from "../../firebase";

interface UsersState {
    users?: AccountFirebase[],
    selectedUser: AccountFirebase | null,
    error?: string,
    searchTerm: string,   
}

const initialState: UsersState = {
    users: undefined,
    selectedUser: null,
    error: undefined,
    searchTerm: ''
}

export const fetchAllUsers = createAsyncThunk<AccountFirebase[], void>(
    'fetch/users',
    async () => {
        const currentUserId = loadState('USERID');
        const users = await GameApi.getAllUsers();
        const filteredUsers = users?.filter((user: ExtendedBuildCharacter) => user.userId !== currentUserId) || [];
        return filteredUsers
    }
);

export const fetchUser = createAsyncThunk<AccountFirebase | undefined, string>(
    'fetch/userById',
    async (userId, { getState }) => {
        const state = getState() as { users: UsersState };
        const users = state.users.users;  
        if (users) {
            return users.find((user: AccountFirebase) => user.userId === userId);
        }
        return undefined;
    }
)

export const usersSlice = createSlice({
    name: 'users',
    initialState,
    reducers: {
        search: (state, action) => {
            state.searchTerm = action.payload;  
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchAllUsers.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.users = action.payload
        })
        builder.addCase(fetchAllUsers.rejected, (state, action) => {
            state.error = action.error.message
        })
        builder.addCase(fetchUser.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.selectedUser = action.payload || null
        })
        builder.addCase(fetchUser.rejected, (state, action) => {
            state.error = action.error.message;
        })
    }
})
export default usersSlice.reducer;
export const usersActions = usersSlice.actions;
