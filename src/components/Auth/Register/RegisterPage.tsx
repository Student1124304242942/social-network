import { FormEvent, useEffect } from 'react';
import styles from '../Login/LoginPage.module.css';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../redux/gemaApp';
import { RootState } from '../../redux/gemaApp';
import { userActions } from '../../redux/auth.slice';
import { register } from '../../redux/auth.slice';
import { Link } from 'react-router-dom';
export type RegisterData = {
  email: {
    value: string;
  };
  password: {
    value: string;
  };
}

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { registerErrorMessage, userId } = useSelector((s: RootState) => s.user);

  useEffect(() => {
    if (userId) {
      navigate('/auth/character');
    }
  }, [userId, navigate]);

  const submitRegister = async (e: FormEvent) => {
    e.preventDefault();
    dispatch(userActions.clearRegisterError());
    const target = e.target as typeof e.target & RegisterData;
    const { email, password } = target;
    await sendRegister(email.value, password.value);
  };

  const sendRegister = async (email: string, password: string) => {
    dispatch(register({ email, password }));
  };

  return (
    <div className={styles.loginForm}>
      <h2>Create an account</h2>
      {registerErrorMessage && (
        <div style={{ backgroundColor: '#ff0000' }}>{registerErrorMessage}</div>
      )}
      <div className={styles.container}>
        <form className={styles.login} onSubmit={submitRegister}>
          <div className={styles.inputs}>
            <div className={styles.input}>
              <label htmlFor="input">Email</label>
              <input type="text"  name="email" id="email"  required/>
            </div>
            <div className={styles.input}>
              <label htmlFor="password">Password</label>
              <input type="password" name="password" id="password" required/>
            </div>
          </div>
          <button type="submit" className={styles.submitBtn}>
            Register
          </button>
          <Link to="/auth/login">Войти</Link>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;