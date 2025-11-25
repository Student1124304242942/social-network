import { useEffect, useState } from 'react';
import { GameApi } from '../../firebase';
import { AccountFirebase } from '../interfasec/forFirebase/auth';
import styles from './Profile.module.css';
import { loadState } from '../redux/storage';
import { editPost, editProfileData, addPost, deletePost, profileActions } from '../redux/profile.slice';
import { Characters } from '../Auth/CharacterBuilding/Characters';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/gemaApp';
import { Post } from '../interfasec/Post';

const Profile = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { isPostAdded } = useSelector((s: RootState) => s.profile);
    const [seed, setSeed] = useState<number>(1);
    const [profileData, setProfileData] = useState<AccountFirebase | undefined>(undefined);
    const [flag, setFlag] = useState<boolean>(false);
    const [postIdBeingEdited, setPostIdBeingEdited] = useState<number | null>(null);
    const userId: string | undefined = loadState('USERID');
    const [editingText, setEditingText] = useState<string>('');
    const [newPostText, setNewPostText] = useState<string>('');

    useEffect(() => {
        if (userId) {
            const fetchProfileData = async (userId: string) => {
                const data = await GameApi.getProfileInfo(userId);
                if (data) {
                    setProfileData({ ...data, posts: data.posts || [] });
                }
            };
            fetchProfileData(userId);
        }
    }, [userId]);

    const closeBtn = () => {
        setTimeout(() => setFlag(true), 300);
    };

    const handleClick = async () => {
        if (!profileData) return;
        console.log(profileData.avatar)
        let updatedProfileData = {
            ...profileData,
            avatar: profileData.avatar
        } as AccountFirebase
        if(!profileData.avatar.startsWith('https')){
            updatedProfileData = {
                ...profileData,
                avatar:  await GameApi.getAvatar(profileData.avatar)
            } as AccountFirebase
        }
        setProfileData(updatedProfileData);
        await dispatch(editProfileData(updatedProfileData));
        setFlag(false);
    };

    const handleChange = (field: keyof AccountFirebase) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (profileData) {
            setProfileData(prevState => ({
                ...prevState,
                [field]: field === 'age' ? Number(e.target.value) : e.target.value,
            }) as AccountFirebase);
        }
    };

    const handleAddPost = async () => {
        if (profileData && newPostText.trim() !== '') {
            const newPost: Post = {
                text: newPostText,
                id: profileData.posts.length,
                time: Date.now(),
            };
            dispatch(addPost(newPost));
            setSeed(Math.random());
            const updatedPosts = [newPost, ...(profileData.posts || [])];
            setProfileData({ ...profileData, posts: updatedPosts });
            setNewPostText('');        
        }
    };

    const handleDeletePost = async (postId: number) => {
        if (profileData) {
            const updatedPosts = profileData.posts.filter(post => post.id !== postId);
            setProfileData(prevState => ({ ...prevState, posts: updatedPosts }) as AccountFirebase);
        }
        await dispatch(deletePost(postId));
    };

    const handleEditPost = async(postId: number) => {
        if (postIdBeingEdited === postId) {
            if (profileData && editingText.trim() !== '') {
                const updatedPosts = profileData.posts.map(post =>
                    post.id === postId ? { ...post, text: editingText, time: Date.now() } : post
                );
    
                await dispatch(editPost({ text: editingText, id: postId, time: Date.now() }));
                setProfileData({ ...profileData, posts: updatedPosts } as AccountFirebase);
                setEditingText('');
                setPostIdBeingEdited(null);
            }
        } else {
            setPostIdBeingEdited(postId);
            const postToEdit = profileData?.posts.find(post => post.id === postId);
            if (postToEdit) {
                setEditingText(postToEdit.text);
            }
        }
    };

    const handlePostChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setNewPostText(e.target.value);
    };

    const handlePostEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditingText(e.target.value);
    };

    if (profileData) {
        return (
            <div className={styles.container}>
                <div className={styles.profileData}>
                    <div className={styles.container}>
                        {flag ? (
                        <select value={profileData.avatar} onChange={handleChange('avatar')} id="avatar" name="avatar" className='auth_select' >
                            {Characters.map((c) => (
                              <option key={c.value} value={c.value}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        ): <img src={profileData.avatar} alt='avatar' />}
                    </div>
                    <div>
                        <h2>{flag ? (
                            <input
                                type="text"
                                name="name"
                                value={profileData.name}
                                onChange={handleChange('name')}
                            />
                        ) : (
                            profileData.name
                        )}</h2>
                        <ul>
                            <li><span>Age</span>: {flag ? <input type="number" name="age" value={profileData.age ?? ''} onChange={handleChange('age')} /> : <span>{profileData.age}</span>}</li>
                            <li><span>Email</span>: <span>{profileData.email}</span></li>
                            <li><span>Quote</span>: {flag ? <input type="text" name="quote" value={profileData.quote} onChange={handleChange('quote')} /> : <span>{profileData.quote}</span>}</li>
                        </ul>
                        <button onClick={flag ? handleClick : closeBtn} className={styles.editButton}>
                            {flag ? 'Save' : 'Edit'}
                        </button>
                    </div>
                </div>
                <div className={styles.postContainer}>
                    <h3>Posts</h3>
                    <div className={styles.idkContainer}>
                        <textarea
                            rows={5}
                            onChange={handlePostChange}
                            placeholder="Add a new post"
                            value={newPostText}
                        />
                        <button className={styles.postButton} onClick={handleAddPost}>Add Post</button>
                    </div>
                    <ul className={styles.postsContainer} key={seed}>
                    {(profileData.posts || []).map((post) => (
                        <li key={post.id} className={styles.postItem}>
                            <div>
                                {postIdBeingEdited === post.id ? (
                                    <input type='text' onChange={handlePostEdit} value={editingText} />
                                ) : (
                                <p>{post.text}</p>
                                )}
                            </div>
                            <div className={styles.postHeader}>
                                <div className={styles.postTimestamp}>
                                    {new Intl.DateTimeFormat('ru-RU').format(post.time)}
                                </div>
                                <div className={styles.btnsContainer}>
                                    {postIdBeingEdited === post.id ? (
                                        <button onClick={() => handleEditPost(post.id)}>
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" width="25px" height="25px">
                                                <path d="M43.171,10.925L24.085,33.446l-9.667-9.015l1.363-1.463l8.134,7.585L41.861,9.378C37.657,4.844,31.656,2,25,2 C12.317,2,2,12.317,2,25s10.317,23,23,23s23-10.317,23-23C48,19.701,46.194,14.818,43.171,10.925z"/>
                                            </svg>
                                        </button>
                                    ) : (
                                        <div className={styles.btnsContainer}>
                                            <button onClick={() => handleEditPost(post.id)}>
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="25px" height="25px">
                                                    <path d="M 22.828125 3 C 22.316375 3 21.804562 3.1954375 21.414062 3.5859375 L 19 6 L 24 11 L 26.414062 8.5859375 C 27.195062 7.8049375 27.195062 6.5388125 26.414062 5.7578125 L 24.242188 3.5859375 C 23.851688 3.1954375 23.339875 3 22.828125 3 z M 17 8 L 5.2597656 19.740234 C 5.2597656 19.740234 6.1775313 19.658 6.5195312 20 C 6.8615312 20.342 6.58 22.58 7 23 C 7.42 23.42 9.6438906 23.124359 9.9628906 23.443359 C 10.281891 23.762359 10.259766 24.740234 10.259766 24.740234 L 22 13 L 17 8 z M 4 23 L 3.0566406 25.671875 A 1 1 0 0 0 3 26 A 1 1 0 0 0 4 27 A 1 1 0 0 0 4.328125 26.943359 A 1 1 0 0 0 4.3378906 26.939453 L 4.3632812 26.931641 A 1 1 0 0 0 4.3691406 26.927734 L 7 26 L 5.5 24.5 L 4 23 z"/>
                                                </svg>
                                            </button>
                                            <button onClick={() => handleDeletePost(post.id)}>
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" width="25px" height="25px">
                                                    <path d="M 33 13 C 31.895 13 31 13.895 31 15 L 31 16 L 18 16 C 15.791 16 14 17.791 14 20 C 14 21.973645 15.432361 23.602634 17.3125 23.929688 L 19.707031 52.664062 C 20.050031 56.777062 23.553641 60 27.681641 60 L 46.318359 60 C 50.446359 60 53.949969 56.778062 54.292969 52.664062 L 56.6875 23.929688 C 58.567639 23.602634 60 21.973645 60 20 C 60 17.791 58.209 16 56 16 L 43 16 L 43 15 C 43 13.895 42.105 13 41 13 L 33 13 z"/>
                                                </svg>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>

                </div>
            </div>
        );
    }

    return null;
};

export default Profile;
