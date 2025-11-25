import { NavLink } from "react-router-dom";
import styles from '../Layout.module.css';
import cl from "classnames";
const Navbar = () => {
  return (
    <nav className={styles.navbar}>
        <NavLink  to='/' className= {({isActive}) => cl(styles.link, {
            [styles.active]: isActive
        })}>Profile</NavLink>
        <NavLink  to='/users' className= {({isActive}) => cl(styles.link, {
            [styles.active]: isActive
        })}>Players</NavLink>
         <NavLink  to='/chats' className= {({isActive}) => cl(styles.link, {
            [styles.active]: isActive
        })}>chats</NavLink>
        <NavLink  to='/games' className= {({isActive}) => cl(styles.link, {
            [styles.active]: isActive
        })}>games</NavLink>
           <NavLink  to='/auth/login' className= {({isActive}) => cl(styles.link, {
            [styles.active]: isActive
        })}>LogoOut</NavLink>
    </nav>
  )
}

export default Navbar