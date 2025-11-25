import styles from './LoginPage.module.css';
import { Link, useNavigate } from 'react-router-dom';
import { RegisterData } from '../Register/RegisterPage';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/gemaApp';
import { RootState } from '../../redux/gemaApp';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import { FormEvent } from 'react';
import { userActions } from '../../redux/auth.slice';
import { login } from '../../redux/auth.slice';
const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const {userId, loginErrorMessage} = useSelector((s: RootState) => s.user);
  useEffect(() => {
    if (userId) {
      navigate('/');
    }
  }, [userId, navigate]);

  const submitRegister = async (e: FormEvent) => {
    e.preventDefault();
    dispatch(userActions.clearLoginError());
    const target = e.target as typeof e.target & RegisterData;
    const { email, password } = target;
    await sendLogin(email.value, password.value);
  };

  const sendLogin = async (email: string, password: string) => {
    dispatch(login({ email, password }));
  };
  return (
    <div className={styles.loginForm}>
      <h2>Enter</h2>
      {loginErrorMessage && (
        <div style={{ backgroundColor: '#ff0000' }}>{loginErrorMessage}</div>
      )}
      <div className={styles.container}>
        <form className={styles.login} onSubmit={submitRegister}> 
          <div className={styles.inputs}>
            <div className={styles.input}>
              <label htmlFor="input">Email</label>
              <input type="text"  name="email" id="email" />
            </div>
            <div className={styles.input}>
              <label htmlFor="password">Password</label>
              <input type="password" name="password" id="password"/>
            </div>
          </div>
          <button type="submit" className={styles.submitBtn}>
            Login
          </button>
          <Link to="/auth/register">Зарегистрироваться</Link>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;