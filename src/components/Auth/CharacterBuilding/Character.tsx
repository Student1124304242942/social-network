import { useNavigate } from 'react-router-dom';
import styles from '../Login/LoginPage.module.css';
import { Characters } from './Characters';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/gemaApp';
import { FormEvent, useEffect } from 'react';
import { buildCharacter } from '../../redux/auth.slice';

export type CharacterData = {
  name: {
    value: string;
  };
  age: {
    value: number;
  };
  avatar: {
    value: string;
  };
  quote: {
    value: string;
  }
}

const Character = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const {isCharacterBuilded, userId} = useSelector((s:RootState) => s.user);

  useEffect(() => {
    if(isCharacterBuilded){
      navigate('/');
    }
  }, [isCharacterBuilded, navigate])
  const submitCharacter = async(e:FormEvent) => {
    e.preventDefault();
    const target = e.target as typeof e.target & CharacterData;
    const {name, age, avatar, quote} = target;
    await sendCharacterData(name.value, age.value, avatar.value, quote.value);
  }

  const sendCharacterData = async(name:string, age:number, avatar:string, quote:string) => {
    if(userId){
      dispatch(buildCharacter({name, age, avatar, quote, userId}));
    }
  }
   return (
    <div className={styles.loginForm}>
      <h2>Build your Character</h2>
      {!isCharacterBuilded && (
        <div style={{ backgroundColor: '#ff0000' }}>fill in all the fields</div>
      )}
      <div className={styles.container}>
        <form className={styles.login} onSubmit={submitCharacter}>
          <div className={styles.inputs}>
            <div className={styles.input}>
              <label htmlFor="name">Name</label>
              <input type="text" name="name" id="name" required />
            </div>
            <div className={styles.input}>
              <label htmlFor="age">Age</label>
              <input type="number" name="age" id="age" required />
            </div>
            <div className={styles.input}>
              <label htmlFor="avatar">Character</label>
              <select id="avatar" name="avatar" className='auth_select' >
                {Characters.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.input}>
              <label htmlFor="quote">Quote</label>
              <input type="text" name="quote" id="quote" required />
            </div>
          </div>
          <button type="submit" className={styles.submitBtn}>
            Create
          </button>
        </form>
      </div>
    </div>
  );
};

export default Character;
