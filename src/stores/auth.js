import { defineStore } from 'pinia';
import { authApi } from '@/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
  }),
  getters: {
    isAuthenticated: s => !!s.token,
    isAdmin: s => s.user?.role === 'admin',
    isInstructor: s => s.user?.role === 'instructor' || s.user?.role === 'admin',
  },
  actions: {
    async login(credentials) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await authApi.login(credentials);
        this.token = data.token;
        this.user = data.user;
        localStorage.setItem('token', data.token);
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed';
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async register(payload) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await authApi.register(payload);
        this.token = data.token;
        this.user = data.user;
        localStorage.setItem('token', data.token);
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed';
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async fetchMe() {
      if (!this.token) return;
      try {
        const { data } = await authApi.me();
        this.user = data;
      } catch {
        this.logout();
      }
    },
    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('token');
    },
  },
});
