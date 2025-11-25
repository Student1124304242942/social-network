import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { loadState } from "./storage";
import { GameApi } from "../../firebase";
import { BuildCharacter } from "../interfasec/forFirebase/auth";
import { PayloadAction } from "@reduxjs/toolkit";
import { Post } from "../interfasec/Post";

type ExtendedBuildCharacter = BuildCharacter & {
    posts: Post[];  
};


interface ProfileState {
    profile?: ExtendedBuildCharacter,
    error?: string,
    isPostAdded: boolean,
    postError?:string
} 

const initialState:ProfileState = {
    profile: undefined,
    error: undefined,
    isPostAdded: false,
    postError: undefined  
};


export const editProfileData = createAsyncThunk(
    'edit/profile',
    async(params: {avatar:string, age:number, quote:string, name:string}) => {
        try {
            const userId:string | undefined = loadState('USERID');
            const {avatar, age, quote, name} = params
            if(userId){
                const data = await GameApi.editProfile({avatar, age, name, quote, userId});
                if(!data) return;
                return data;
            }
        }catch(error){
            console.log(error);
        }
    }
)

export const addPost = createAsyncThunk(
    'add/post',
    async(params:{text:string, id:number, time:number}) => {
        try {
            const {text, id, time} = params;
            const userId:string | undefined = loadState('USERID');
            if(userId){
                const data = await GameApi.addPost({userId, text, id, time});
                return data;
            }
        }catch(error){
            console.log(error);
        }
    }
)

export const deletePost = createAsyncThunk(
    'delete/post',
    async (id:number) => {
        try {
            const userId:string | undefined = loadState('USERID');
            if(userId){
                const data = await GameApi.delePost({userId, id});
                return data;
            }
        }catch(error){
            console.log(error);
        }
    }
)

export const editPost = createAsyncThunk(
    'edit/post',
    async(params: {text:string, id:number, time:number}) => {
        try {
            const userId:string | undefined = loadState('USERID');
            const {text, id, time} = params;
            if(userId){
                const data = await GameApi.editPost({userId, text, id, time});
                return data;
            }
        }catch(error){
            console.log(error);
        }
    } 
)

export const profileSlice = createSlice({
    name: 'profile',
    initialState,
    reducers: {
        addPost: (state, action: PayloadAction<Post>) => {
            if (!state.profile) {
                const userId:string | undefined = loadState('USERID');
                if(userId){
                    state.profile = {
                        posts: [],
                        userId: userId,
                        name:'',
                        age: 0,
                        quote: '',
                        avatar: ''
                    } as ExtendedBuildCharacter;
                    state.profile.posts.push(action.payload);
                }
            }else{
                state.profile.posts.push(action.payload);
            }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(editProfileData.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.profile = action.payload;
            state.error = undefined;
        })
        builder.addCase(editProfileData.rejected, (state, action) => {
            state.error = action.error.message;
        })
        builder.addCase(addPost.fulfilled, (state, action) => {
            if(!action.payload) return;
            state.isPostAdded = action.payload;
        })
        builder.addCase(addPost.rejected, (state, action) => {
            state.postError = action.error.message
        })
        builder.addCase(deletePost.fulfilled, (state, action) => {
            if(!action.payload) return;
            if(state.profile){
                state.profile.posts = action.payload;
            }
        })
        builder.addCase(editPost.rejected, (state, action) => {
            state.error = action.error.message;
        })
    }
})

export default profileSlice.reducer;
export const profileActions = profileSlice.actions;

