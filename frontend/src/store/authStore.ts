import { create } from 'zustand';
import { User, LoginCredentials, RegisterData } from '@types';
import { authService } from '@services/authService';
import { toast } from 'react-toastify';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: authService.getCurrentUser(),
  token: authService.getToken(),
  isAuthenticated: authService.isAuthenticated(),
  loading: false,
  error: null,

  login: async (credentials: LoginCredentials) => {
    set({ loading: true, error: null });
    try {
      const { token, user } = await authService.login(credentials);
      set({
        user,
        token,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
      toast.success(`Welcome back, ${user.name}!`);
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed';
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  register: async (data: RegisterData) => {
    set({ loading: true, error: null });
    try {
      const { token, user } = await authService.register(data);
      set({
        user,
        token,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
      toast.success(`Welcome, ${user.name}! Your account has been created.`);
    } catch (error: any) {
      const errorMessage = error.message || 'Registration failed';
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  },

  logout: () => {
    authService.logout();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
    });
    toast.info('You have been logged out');
  },

  checkAuth: async () => {
    if (!authService.isAuthenticated()) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
      });
      return;
    }

    set({ loading: true });
    try {
      const user = await authService.getMe();
      set({
        user,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
    } catch (error: any) {
      authService.logout();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: error.message || 'Authentication failed',
      });
    }
  },

  clearError: () => set({ error: null }),
}));
