import React, { useEffect } from 'react';
import { fetchAllUsers } from '../redux/users.slice';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/gemaApp';
import { Link, useNavigate } from 'react-router-dom';
import { usersActions } from '../redux/users.slice';
import { loadState } from '../redux/storage';
import styles from './Users.module.css';  
import { GameApi } from '../../firebase';
const Users = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { searchTerm, users, error } = useSelector((state: RootState) => state.users);
    let chatHref:string | undefined = undefined;
    useEffect(() => {
        dispatch(fetchAllUsers());
    }, [dispatch]);

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        dispatch(usersActions.search(event.target.value));
    };

    const filteredUsers = users?.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const createMessage = async (event: React.MouseEvent<HTMLButtonElement, MouseEvent>, recipientId?: string) => {
        event.preventDefault();
        const userId: string | undefined = loadState('USERID');
        if (userId && recipientId) {
            try {
                chatHref = await GameApi.createOrGetChat(userId, recipientId);
                console.log(chatHref);
            } catch (error) {
                console.error('Failed to add chat:', error);
            }finally{
                if(chatHref){
                    navigate(`/chats/${chatHref}`)
                }
            }
        }
    };
    

    if (error) {
        return <div>Error: {error}</div>;
    }

    if (users) {
        return (
            <div className={styles.userContainer}>
                <h2>User List</h2>
                <input
                    type='text'
                    name='search'
                    value={searchTerm}
                    onChange={handleSearchChange}
                    placeholder="Search users..."
                    className={styles.inputSearch} 
                />
                <ul className={styles.userList}>
                    {filteredUsers?.map(user => (
                        <Link to={`/users/${user.userId}`} key={user.userId} className={styles.userCard}>
                        <img src={user.avatar} alt={`${user.name}'s avatar`} className={styles.userAvatar} />
                        <div className={styles.userInfo}>
                            <h3 className={styles.userName}>{user.name}</h3>
                            <p className={styles.userAge}>Age: {user.age}</p>
                            <p className={styles.userQuote}>Quote: "{user.quote}"</p>
                        </div>
                        <div className={styles.buttonContainer}>
                            <button onClick={(event) => createMessage(event, user.userId)}>
                                Message
                            </button>
                            <button>
                                Friend
                            </button>
                        </div>
                    </Link>
                    
                    ))}
                </ul>
            </div>
        );
    }
};

export default Users;
