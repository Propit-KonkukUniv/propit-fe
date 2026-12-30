import { Navigate, Outlet } from 'react-router-dom';
import { getAccessToken } from '@shared/apis/tokenStorage';

/** 로그인해야 볼 수 있는 화면 */
export const RequireLogin = () =>
  getAccessToken() ? <Outlet /> : <Navigate to="/login" replace />;

/** 로그인 전에만 보는 화면. 이미 로그인했다면 홈으로 보낸다. */
export const RequireLogout = () =>
  getAccessToken() ? <Navigate to="/home" replace /> : <Outlet />;
