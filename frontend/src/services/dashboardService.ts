import type { DashboardData } from '../types/dashboard';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api';

export async function getDashboard(): Promise<DashboardData> {
  const response = await fetch(`${API_URL}/dashboard`);

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message || `HTTP error ${response.status}`
    );
  }

  return response.json();
}
