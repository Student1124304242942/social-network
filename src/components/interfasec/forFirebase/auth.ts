import { Chat } from "../Chat";
import { Post } from "../Post";
export interface BuildCharacter {
    name:string;
    age:number;
    avatar:string;
    quote:string;
    userId:string;
}

export interface ExtendedBuildCharacter extends BuildCharacter {
    posts: Post[];
}

export interface AuthFirebase {
    email: string;
    password:string;
}

export interface AccountFirebase {
    userId: string;
    avatar: string;
    age: number;
    name: string;
    quote: string;
    email: string;
    posts: Post[];
    chats: Chat[];
    friends: Array<string>;
}