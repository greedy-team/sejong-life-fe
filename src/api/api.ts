import axios from 'axios';
import { endSession, getSession } from '../lib/auth/session';

const BASE_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

export const authApi = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

authApi.interceptors.request.use(
  (config) => {
    const session = getSession();
    if (session)
      config.headers.set('Authorization', `Bearer ${session.accessToken}`);
    return config;
  },
  undefined,
  { synchronous: true },
);

authApi.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    const authorization = error.config?.headers.get('Authorization');
    if (
      typeof authorization === 'string' &&
      authorization.startsWith('Bearer ')
    ) {
      endSession(authorization.slice('Bearer '.length));
    }
  }
  return Promise.reject(error);
});

export const meetingAuthApi = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

meetingAuthApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('meetingAccessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);
