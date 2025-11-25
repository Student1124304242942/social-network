import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { GameApi } from "../../firebase";
import { saveState } from "./storage";
interface AuthState  {
    userId: string | null;
    loginErrorMessage?: string;
    registerErrorMessage?: string;
    isCharacterBuilded: boolean;
}

const initialState:AuthState = {
    userId: null,
    loginErrorMessage: undefined,
    registerErrorMessage: undefined,
    isCharacterBuilded: false
} 

export const register = createAsyncThunk(
    'user/register',
    async(params: {email:string, password:string}) => {
        try {
            const {email, password} = params;
            const data = await GameApi.addUser({email, password});
            return data;
        }catch(e){
            if(e instanceof Error){
                console.log(e);
            }
        }
    }
)

export const login = createAsyncThunk(
    'user/login',
    async(params: {email:string, password:string}) => {
        try {
            const {email, password} = params;
            const data = await GameApi.login({email, password});
            return data;
        }catch(e){
            if(e instanceof Error){
                console.log(e);
            }
        }
    }
)

export const buildCharacter = createAsyncThunk(
    'user/character',
    async(params: {avatar:string, age:number, name:string, quote:string, userId:string}) => {
        try {
            const {avatar, age, name, quote, userId} = params;
            const data = await GameApi.buildCharacter({avatar, age, name, quote, userId});
            return data;
        }catch(e){
            if(e instanceof Error){
                console.log(e);
            }
        }
    }
)

export const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        clearRegisterError: (state) => {
            state.registerErrorMessage = undefined;
        },
        clearLoginError: (state) => {
            state.loginErrorMessage = undefined;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(register.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.userId = action.payload;
            saveState(state.userId, 'USERID');
            state.registerErrorMessage = undefined;    
        })
        builder.addCase(register.rejected, (state, action) => {
            state.loginErrorMessage = action.error.message;
        })
        builder.addCase(buildCharacter.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.isCharacterBuilded = action.payload; 
        })
        builder.addCase(buildCharacter.rejected, (state) => {
            state.isCharacterBuilded = false
        })
        builder.addCase(login.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.userId = action.payload;
            saveState(state.userId, 'USERID');
        })
    }
})

export default userSlice.reducer;
export const userActions = userSlice.actions;