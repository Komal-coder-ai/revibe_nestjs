// Zustand store for API state management in admin UI
import { create } from 'zustand';
import { adminLogin } from '../api/adminLogin';

interface ApiState {
  loading: boolean;
  error: string | null;
  data: any;
  fetchApi: (key: string, options: RequestInit) => Promise<void>;
}

export const useApiStore = create<ApiState>((set) => ({
  loading: false,
  error: null,
  data: null,
  fetchApi: async (_key, options) => {
    set({ loading: true, error: null, data: null });
    try {
      if (_key === 'adminLogin') {
        const body = options?.body ? JSON.parse(options.body as string) : {};
        const result = await adminLogin(body);
        set({ data: result, loading: false });
        return;
      }
      // fallback: simulate error for unknown keys
      throw new Error('API endpoint not implemented in mock');
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },
}));
