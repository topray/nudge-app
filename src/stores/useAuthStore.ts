import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const token = localStorage.getItem('nudge_token');
  const userStr = localStorage.getItem('nudge_user');
  const user = userStr ? JSON.parse(userStr) : null;

  return {
    token,
    user,
    isAuthenticated: !!token,

    login: (token, user) => {
      localStorage.setItem('nudge_token', token);
      localStorage.setItem('nudge_user', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },

    logout: () => {
      localStorage.removeItem('nudge_token');
      localStorage.removeItem('nudge_user');
      set({ token: null, user: null, isAuthenticated: false });
    },
  };
});
