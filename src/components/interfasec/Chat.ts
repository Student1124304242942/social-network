import { Timestamp } from "firebase/firestore";

export interface Chat {
    id:string;
    participants: string[];
    lastMessage: string;
    timestamp: Timestamp;
  }