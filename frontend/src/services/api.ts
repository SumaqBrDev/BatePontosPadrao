import axios from 'axios';

type RefreshResponseData = {
  dados?: {
    accessToken?: string;
    refreshToken?: string;
  };
};

export function extrairTokensRotacionados(
  resposta: RefreshResponseData,
  refreshTokenAtual: string,
) {
  const accessToken = resposta.dados?.accessToken;
  const refreshToken = resposta.dados?.refreshToken;

  if (!accessToken || !refreshToken || refreshToken === refreshTokenAtual) {
    throw new Error('Refresh token rotacionado ausente ou inválido.');
  }

  return { accessToken, refreshToken };
}

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:3001') + '/api',
  timeout: 10000,
});

// Injeta o Access Token em cada requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Tenta Refresh Token quando o Access Token expira (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url ?? '';
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:3001') + '/api/auth/refresh', { refreshToken });
        const tokens = extrairTokensRotacionados(data, refreshToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
        localStorage.setItem('accessToken', tokens.accessToken);
        originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return api(originalRequest);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
