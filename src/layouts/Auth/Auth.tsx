import { Outlet } from "react-router-dom";
import styles from './Auth.module.css';

export default function AuthLayout() {
    return (
    <div className={styles.auth}>
        <div className={styles.container}>
            <h1>Welcome to Gambling</h1>
            <div>
                <Outlet/>
            </div>
        </div>
    </div>
    );
}