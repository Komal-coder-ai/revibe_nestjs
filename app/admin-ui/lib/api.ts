// API utility for admin UI
export async function apiFetch<T = any>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(endpoint, options);
  if (!res.ok) throw new Error('API error');
  return res.json();
}
