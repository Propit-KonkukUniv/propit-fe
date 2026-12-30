import { createBrowserRouter, Navigate } from 'react-router-dom';
import Test from '../../pages/Test';
import Home from '../../pages/home/Home';
import Login from '../../pages/login/Login';
import Signup from '../../pages/signup/Signup';
import Daily from '../../pages/daily/Daily';
import Statistics from '../../pages/statistics/Statistics';
import Write from '../../pages/write/Write';
import History from '../../pages/history/History';
import Edit from '../../pages/edit/Edit';
import { RequireLogin, RequireLogout } from './AuthRoutes';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/test',
    element: <Test />,
  },
  {
    element: <RequireLogout />,
    children: [
      {
        path: '/login',
        element: <Login />,
      },
      {
        path: '/signup',
        element: <Signup />,
      },
    ],
  },
  {
    element: <RequireLogin />,
    children: [
      {
        path: '/home',
        element: <Home />,
      },
      {
        path: '/daily',
        element: <Daily />,
      },
      {
        path: '/statistics',
        element: <Statistics />,
      },
      {
        path: '/write',
        element: <Write />,
      },
      {
        path: '/history',
        element: <History />,
      },
      {
        path: '/history/:tradeLogId/edit',
        element: <Edit />,
      },
    ],
  },
]);

export default router;
