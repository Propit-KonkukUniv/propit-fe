import api from '../axios';

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface UserSignupRequest {
  email: string;
  nickname: string;
  password: string;
}

export interface UserUpdateNicknameRequest {
  nickname: string;
}

export async function userLoginApi(body: UserLoginRequest) {
  const res = await api.post('/users/login', body);
  const responseData = res.data;

  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');

  if (responseData.success && responseData.data?.accessToken) {
    localStorage.setItem('accessToken', responseData.data.accessToken);

    if (responseData.data.refreshToken) {
      localStorage.setItem('refreshToken', responseData.data.refreshToken);
    }
  }

  return responseData;
}

export async function userSignupApi(body: UserSignupRequest) {
  const res = await api.post('/users/signup', body);
  return res.data;
}

export async function userLogoutApi() {
  try {
    await api.post('/users/logout', null, { timeout: 5000 });
  } finally {
    // 서버 요청이 실패해도 이 브라우저에서는 로그아웃되어야 한다
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}

export async function userMeApi() {
  const res = await api.get('/users/me');
  return res.data;
}

export async function userUpdateNicknameApi(body: UserUpdateNicknameRequest) {
  const res = await api.patch('/users/me', body);
  return res.data;
}
