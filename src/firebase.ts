import { initializeApp } from "firebase/app";
import { child, getDatabase, ref, set, get, remove } from "firebase/database";
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { AccountFirebase, AuthFirebase } from "./components/interfasec/forFirebase/auth";
import { BuildCharacter } from "./components/interfasec/forFirebase/auth";
import { ExtendedPost, Post } from "./components/interfasec/Post";
import { Notification } from "./components/interfasec/Notification";
import { Chat } from "./components/interfasec/Chat";
import { getFirestore, collection,getDoc, doc, addDoc, updateDoc, onSnapshot, query, orderBy, serverTimestamp, setDoc,  where,  getDocs, deleteDoc} from "firebase/firestore";
import { Message } from "./components/interfasec/Messages";

const firebaseConfig = {
  apiKey: "AIzaSyAIqjL_6BpZzd53Dpv6osuQpXmEDlqZBrE",
  authDomain: "gambling-gm.firebaseapp.com",
  projectId: "gambling-gm",
  storageBucket: "gambling-gm.firebasestorage.app",
  messagingSenderId: "839124254982",
  appId: "1:839124254982:web:3eb5f8985a93d369f25e87",
  measurementId: "G-GRWSXKKTJF"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
const firestore = getFirestore(app);

export const GameApi = {
  async getProfileInfo(profileId: string): Promise<AccountFirebase | undefined> {
    const snapshot = await get(child(ref(db), `profiles/${profileId}`));
    const profileData = snapshot.val();
    if (profileData === null) return;
    return profileData;
  },

   
  async getAllUsers(): Promise<AccountFirebase[] | undefined> {
    const snapshot = await get(child(ref(db), 'profiles'));
    const users = snapshot.val();
    if(users === null) return;
    const usersArray: AccountFirebase[] = Object.values(users);
    return usersArray;
  },

  async getAvatar(character: string): Promise<string | undefined> {
    const snapshot = await get(child(ref(db), `avatars/${character}`));
    const avatar = snapshot.val();
    if (avatar === null) return;
    return avatar;
  },

  async getAvatarByUserId(userId: string): Promise<string | undefined> {
    const snapshot = await get(child(ref(db), `profiles/${userId}`));
    const userData = snapshot.val();
    if(userData === null || userData.avatar === null) return;
    return userData.avatar;
  },

  async getUserIdentity(userId:string): Promise<string | undefined> {
    const snapshot = await get(child(ref(db), `profiles/${userId}`));
    const userData = snapshot.val();
    if(userData === null || userData.name === null) return;
    return userData.name;
  },

  async addUser({ email, password }: AuthFirebase) {
    try {
      const newUser = await createUserWithEmailAndPassword(auth, email, password);
      const uid = newUser.user.uid;
      const profileData:AccountFirebase = {
        userId: uid,
        avatar: '',
        age: 0,
        name: '',
        quote: '',
        email: email,
        posts: [],
        chats: [],
        friends: [],
      };
      await set(ref(db, `profiles/${uid}`), profileData);
      return uid;
    } catch (error) {
      console.log(error);
    }
  },

  async login({ email, password }: AuthFirebase) {
    try {
      const user = await signInWithEmailAndPassword(auth, email, password);
      return user.user.uid;
    } catch (error) {
      console.log(error);
      return undefined;
    }
  },

  async buildCharacter({ avatar, age, name, quote, userId }: BuildCharacter) {
    try {
      const profileData = await this.getProfileInfo(userId);
      const characterAvatar = await this.getAvatar(avatar);
      if (profileData && characterAvatar) {
        const updatedProfileData = {
          ...profileData,
          avatar: characterAvatar,
          age: age,
          name: name,
          quote: quote
        };
        await set(ref(db, `profiles/${userId}`), updatedProfileData);
        return true;
      }
    } catch (error) {
      console.log(error);
    }
    return false;
  },

  async addPost({ userId, text, id, time }: ExtendedPost) {
    try {
      const profileDate = await this.getProfileInfo(userId);
      const newPost = {
        id: id,
        text: text,
        time: time
      };
      if (profileDate ) {
        const updatedProfileData = {
          ...profileDate,
          posts: [newPost, ...(profileDate.posts || [])]
        };
      
        await set(ref(db, `profiles/${userId}`), updatedProfileData);
       
        return true;
      }
      return false;
    } catch (error) {
      console.log(error);
    }
  },

  async delePost({ userId, id }: { userId: string, id: number }) {
    try {
      const profileData = await this.getProfileInfo(userId);
 
      if (profileData) {
        const newPosts = profileData.posts.filter((post: Post) => post.id !== id);
        const updatedProfileData = {
          ...profileData,
          posts: newPosts
        };
  
        await set(ref(db, `profiles/${userId}`), updatedProfileData);

        return newPosts;
      }
    } catch (error) {
      console.log(error);
    }
  },

  async editProfile({ avatar, age, name, quote, userId }: BuildCharacter) {
    try {
      const profileData = await this.getProfileInfo(userId);
      if (profileData) {
        const updatedProfileData = {
          ...profileData,
          avatar: avatar,
          age: age,
          name: name,
          quote: quote,
        };
        const profileDate = {
          userId: userId,
          avatar: avatar,
          age: age,
          name: name,
          quote: quote,
          posts: profileData.posts
        };
        await set(ref(db, `profiles/${userId}`), updatedProfileData);
        return profileDate;
      }
    } catch (error) {
      console.log(error);
    }
  },

  async editPost({ userId, text, id, time }: ExtendedPost) {
    try {
      const profileData = await this.getProfileInfo(userId);
      if(profileData){
        const postIndex = profileData.posts.findIndex((post: Post) => post.id === id);
        if(postIndex !== -1){
          const updatedPost: Post = {
            ...profileData.posts[postIndex],
            text: text,
            time: time
          }
          const updatedPosts = [...profileData.posts];
          updatedPosts[postIndex] = updatedPost;
          await set(ref(db, `profiles/${userId}`), {
            ...profileData,
            posts: updatedPosts
          } );
          return updatedPosts;
        }
      }
    }catch(error){
      console.log(error);
    }
  },

  async fetchAnotherProfile(userId:string):Promise<AccountFirebase | undefined>{
    try {
      const profileData = await this.getProfileInfo(userId);
      if(!profileData) return;
      return profileData;
    }catch(error){
      console.log(error)
    }
  },
  
  async getRandomUser(): Promise<AccountFirebase | void> {
    try {
        const users = await this.getAllUsers();
        if (!users || users.length === 0) return;  
        const randomIndex = Math.floor(Math.random() * users.length);  
        return users[randomIndex];  
    } catch (error) {
        console.log(error);
    }
  },
  
  async sendNotification({ userId, message }: { userId: string; message: string, }) {
    const notificationId = new Date().getTime().toString();  
    const notificationData: Notification = {
        id: notificationId,
        userId,
        message,
        timestamp: new Date().toISOString(),
        acknowledged: false
    };
    await set(ref(db, `notifications/${userId}/${notificationId}`), notificationData);
  },

  async acknowledgeNotification(userId: string, notificationId: string) {
   
    await set(ref(db, `notifications/${userId}/${notificationId}/acknowledged`), true);
    
    await remove(ref(db, `notifications/${userId}/${notificationId}`));
  },
  async getChatInfo(chatId: string): Promise<Chat | void> {
    try {
      const chatRef = doc(firestore, 'chats', chatId);
      const chatSnap = await getDoc(chatRef);
        
      if (chatSnap.exists()) {
          return {
              id: chatSnap.id,
              ...chatSnap.data()
          } as Chat;
      }
    } catch(error) {
      console.log('Error getting chat info:', error);
    }
},

  async createOrGetChat(userId:string, recipientId:string):Promise<string | undefined>{
    try {
      const chatId = [userId, recipientId].sort().join('-');
      const chatRef =  doc(firestore, 'chats', chatId);
      const chatSnap = await getDoc(chatRef);
      if(!chatSnap.exists()){
        await setDoc(chatRef, {
          participants: [userId, recipientId],
          lastMessage: '',
          timestamp: serverTimestamp()
        })
      }
      console.log('jnk')
      return chatId;
    }catch(error){
      console.log(error)
    }
  },

  async deleteChat(chatId: string): Promise<void> {
    try {
      const chatRef = doc(firestore, 'chats', chatId);
      await deleteDoc(chatRef);
    } catch (error) {
      console.error('Error deleting chat:', error);
      throw new Error('Failed to delete chat');
    }
  },

  async sendMessage(chatId: string, senderId: string, text:string){
    try {
      const messageRef = collection(firestore, `chats/${chatId}/messages`);

      await addDoc(messageRef, {
        text, 
        senderId,
        timestamp: serverTimestamp()
      })

      const chatRef = doc(firestore, 'chats', chatId);
      await updateDoc(chatRef, {
        lastMessage: text,
        timestamp: serverTimestamp()
      });

      
    }catch(error){
      console.log(error)
    }
  },

  async getUserChats(userId: string):Promise<Chat[] | void> {
    try {
      const chatsRef = collection(firestore, 'chats');
      const q = query(chatsRef, where('participants', 'array-contains', userId));
  
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        participants: doc.data().participants,
        lastMessage: doc.data().lastMessage,
        timestamp: doc.data().timestamp
      }))
    }catch(error){
      console.log(error)
    }
  },

  subscribeToMessages(chatId: string, callback: (messages: Message[]) => void){
    try {
      const messagesRef = collection(firestore, `chats/${chatId}/messages`);
      const q = query(messagesRef, orderBy('timestamp'));
      return onSnapshot(q, (snapshot) => {
        const messages = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        callback(messages as Message[]);
      })
    }catch(error){
      console.log(error);
    }
  },

  subscribeToUserChats(userId: string, callback: (chats: Chat[]) => void[]){
    try {
      const chatsRef = collection(firestore, 'chats');
      const q = query(chatsRef, where('participants', 'array-contains', userId));
  
      return onSnapshot(q, (snapshot) => {
        const chats = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        callback(chats as Chat[]);
      })
    }catch(error){
      console.log(error);
    }
  }
};

export default auth;
