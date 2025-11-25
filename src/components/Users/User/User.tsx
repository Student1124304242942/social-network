import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../../redux/gemaApp';
import { fetchUser } from '../../redux/users.slice';
import styles from '../../Profile/Profile.module.css';

const User = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { id } = useParams<{ id: string }>();
    const { selectedUser } = useSelector((state: RootState) => state.users);

    useEffect(() => {
        if (id) {
            dispatch(fetchUser(id));
        }
    }, [dispatch, id]);

    if (!selectedUser) {
        return <div>Loading...</div>;  
    }

    return (
        <div className={styles.container}>
            <div className={styles.profileData}>
                <div className={styles.container}>
                    <img src={selectedUser.avatar} alt='avatar' className={styles.avatar} />
                </div>
                <div>
                    <h2>{selectedUser.name}</h2>
                    <ul>
                        <li><span>Age</span>: <span>{selectedUser.age}</span></li>
                        <li><span>Email</span>: <span>{selectedUser.email}</span></li>
                        <li><span>Quote</span>: <span>{selectedUser.quote}</span></li>
                    </ul>
                </div>
            </div>
            <div className={styles.postContainer}>
                <h3>Posts</h3>
                <ul className={styles.postsContainer}>
                    {(selectedUser.posts || []).map(post => (
                        <li key={post.id} className={styles.postItem}>
                            <p>{post.text}</p>
                            <div>
                                <div>
                                    {new Intl.DateTimeFormat('ru-RU').format(post.time)}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default User;
