import { create } from 'zustand';
import BASE_URL, { ROUTES } from '../baseUrl';


interface FetchApiOptions extends RequestInit {
  urlParams?: Record<string, any>;
}

interface ApiState {
  loading: boolean;
  error: string | null;
  data: any;
  fetchApi: (routeKey: keyof typeof ROUTES, options?: FetchApiOptions) => Promise<void>;
}

export const useApiStore = create<ApiState>((set) => ({
  loading: false,
  error: null,
  data: null,
  fetchApi: async (routeKey, options = {}) => {
    set({ loading: true, error: null });
    try {
      let url = `${BASE_URL}${ROUTES[routeKey]}`;
      if (options.urlParams) {
        const params = new URLSearchParams();
        Object.entries(options.urlParams).forEach(([key, value]) => {
          if (value !== undefined && value !== null) params.append(key, String(value));
        });
        url += `?${params.toString()}`;
      }
      const fetchOptions = { ...options };
      delete fetchOptions.urlParams;
      const res = await fetch(url, fetchOptions);
      if (!res.ok) throw new Error(`Error: ${res.status}`);
      const data = await res.json();
      set({ data, loading: false });
    } catch (error: any) {
      set({ error: error.message || 'Unknown error', loading: false });
    }
  },
}));
