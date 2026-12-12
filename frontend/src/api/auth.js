import { api } from './client';

export const authApi = {
  me: () => api('/auth/me').then(r => r.user),
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }).then(r => r.user),
  register: f => api('/auth/register', { method: 'POST', body: { ...f, birthYear: Number(f.birthYear) } }).then(r => r.user),
  logout: () => api('/auth/logout', { method: 'POST' }),
  setAvatar: avatar => api('/auth/me/avatar', { method: 'PATCH', body: { avatar } }).then(r => r.user),
  setNickname: nickname => api('/auth/me/nickname', { method: 'PATCH', body: { nickname } }).then(r => r.user),
  operatorProgress: () => api('/operator/progress').then(r => r.users)
};
