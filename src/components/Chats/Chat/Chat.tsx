import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styles from '../Chats.module.css';
import cl from "classnames";
import { GameApi } from "../../../firebase";
import { Timestamp } from "firebase/firestore";
import { loadState } from "../../redux/storage";

interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: Timestamp;
}

interface ChatData {
  name: string;
  avatar: string;
}

const Chat = () => {
  const { id: chatId } = useParams<{ id: string }>();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatData, setChatData] = useState<ChatData>({ name: '', avatar: '' });
  const [userId, setUserId] = useState('');
  const [userAvatar, setUserAvatar] = useState('');

  useEffect(() => {
    if (!chatId) return;
    const id  = chatId.split('-').join('');
    const userId = loadState('USERID') as string;
    const recipientId = id.replace(userId, '');
    
    setUserId(userId);
 
    GameApi.getProfileInfo(userId)
      .then(profile => {
        if (profile) setUserAvatar(profile.avatar);
      });
 
    GameApi.getChatInfo(chatId)
      .then(chat => {
        if (chat) {
           
          GameApi.getProfileInfo(recipientId)
            .then(recipientProfile => {
              if (recipientProfile) {
                setChatData({
                  name: recipientProfile.name,
                  avatar: recipientProfile.avatar
                })
              }else{
                console.log('fdfd');
                console.log(  GameApi.getProfileInfo(recipientId));
                console.log(recipientId);
              }
            });
        }
      });

    const unsubscribe = GameApi.subscribeToMessages(chatId, (newMessages) => {
      console.log(newMessages);
      setMessages(newMessages.map(msg => ({
        ...msg,
      })));
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [chatId]);

  const handleSendMessage = async () => {
    if (!message.trim() || !chatId || !userId) return;
    
    try {
      await GameApi.sendMessage(chatId, userId, message);
      setMessage('');
    } catch (error) {
      console.error('Ошибка отправки сообщения:', error);
    }
  };

  return (
    <div className={styles.chatContainer}>
      <div className={styles.header}>
        <img 
          src={chatData.avatar} 
          alt={`${chatData.name}'s avatar`} 
          className={styles.avatar} 
        />
        <h2 className={styles.recipientName}>{chatData.name}</h2>
      </div>
      
      <div className={styles.messagesContainer}>
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={cl(styles.message, {
              [styles.currentMessage]: msg.senderId === userId,
              [styles.receivedMessage]: msg.senderId !== userId
            })}
          >
            <div className={styles.messageHeader}>
              <img 
                src={msg.senderId === userId ? userAvatar : chatData.avatar} 
                alt="sender avatar" 
                className={styles.senderAvatar} 
              />
              <span className={styles.senderName}>
                {msg.senderId === userId ? "Вы" : chatData.name}
              </span>
            </div>
            <p>{msg.text}</p>
            <span className={styles.timestamp}>
              {}
            </span>
          </div>
        ))}
        
        {messages.length === 0 && (
          <div className={styles.warning}>Сообщений нет, напишите первое сообщение</div>
        )}
      </div>

      <div className={styles.inputContainer}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Напишите сообщение..."
          className={styles.input}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
        />
        <button 
          onClick={handleSendMessage} 
          className={styles.sendButton}
        >
          Отправить
        </button>
      </div>
    </div>
  );
}

export default Chat;