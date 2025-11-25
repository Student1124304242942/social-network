import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { createHashRouter } from 'react-router-dom';
import { gameApp } from './components/redux/gemaApp';
import AuthLayout from './layouts/Auth/Auth';
import LoginPage from './components/Auth/Login/LoginPage';
import RegisterPage from './components/Auth/Register/RegisterPage';
import MenuLayout from './layouts/Menu/Layout';
import Profile from './components/Profile/Profile';
import ErrorPage from './components/Erorr/ErrorPage';
import { Suspense } from 'react';
import Character from './components/Auth/CharacterBuilding/Character';
import Users from './components/Users/Users';
import User from './components/Users/User/User';
import Chats from './components/Chats/Chats';
import PlayingPage from './components/PlayingPage/PlayingPage';
import Dth from './components/DTH/Dth';
import Chat from './components/Chats/Chat/Chat';
const router = createHashRouter([
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'character',
        element: <Character/>
      }
    ],
  },
  {
    path: '/',
    element: <MenuLayout />,
    children: [
      {
        path: '/',
        element: 
          <Suspense fallback={<>Загрузка...</>}>
            <Profile/>
          </Suspense>
      },
      {
        path: '/users',
        element: <Users/>
      },
      {
        path: '/users/:id',
        element: <User/>,
        errorElement: <>Ошибка</>
      },
      {
        path: '/chats/',
        element: <Chats/>
      },
      {
        path: '/chats/:id',
        element: <Chat/>
      },
      {
        path: '/games',
        element: <PlayingPage/>
      },
      {
        path: '/games/id',
        element: <Dth/>
      }
    ],
  },
  {
    path: '*',
    element: <ErrorPage />,
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={gameApp}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);
