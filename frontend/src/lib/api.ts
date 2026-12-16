export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7130';

export async function apiFetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}
