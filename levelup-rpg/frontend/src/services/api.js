import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (username, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    return api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const gameService = {
  getProfile: (lang = 'en') => api.get(`/game/profile?lang=${lang}`),
  
  startCodingSession: (data) => api.post('/game/coding/start', data),
  endCodingSession: (data) => api.post('/game/coding/end', data),
  
  getDungeons: (difficulty, lang = 'en') => 
    api.get(`/game/dungeons${difficulty ? `?difficulty=${difficulty}&` : '?'}lang=${lang}`),
  enterDungeon: (dungeonId) => api.post(`/game/dungeons/${dungeonId}/enter`),
  
  getChallenges: (mode, difficulty, lang = 'en') => {
    const params = new URLSearchParams();
    if (mode) params.append('mode', mode);
    if (difficulty) params.append('difficulty', difficulty);
    params.append('lang', lang);
    return api.get(`/game/challenges?${params.toString()}`);
  },
  submitChallenge: (data) => api.post('/game/challenges/submit', data),
  
  getQuests: (type, lang = 'en') => 
    api.get(`/game/quests${type ? `?quest_type=${type}&` : '?'}lang=${lang}`),
  claimQuestReward: (questId) => api.post(`/game/quests/${questId}/claim`),
  
  getShopItems: (itemType, lang = 'en') => 
    api.get(`/game/shop${itemType ? `?item_type=${itemType}&` : '?'}lang=${lang}`),
  purchaseItem: (data) => api.post('/game/shop/purchase', data),
  equipItem: (data) => api.post('/game/inventory/equip', data),
  
  getLeaderboard: (limit = 10) => api.get(`/game/leaderboard?limit=${limit}`),
};

export const websocketService = {
  connect: (userId) => {
    const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);
    return ws;
  }
};

export default api;