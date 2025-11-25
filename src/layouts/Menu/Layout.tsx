import {   Outlet } from "react-router-dom";
import styles from './Layout.module.css';
import Navbar from "./Navbar/Navbar";
export default function MenuLayout() {
    return (  
        <div className={styles.menu}>
            <header className={styles.header}>
                <Navbar/>
                <h1>
                    Gambling
                </h1>
            </header>
            <main className={styles.content}>
                <Outlet />
            </main>        
        </div>
    );
}
