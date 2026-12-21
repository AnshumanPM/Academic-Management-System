import axios, { type AxiosResponse } from "axios";

export interface ApiResponse<T> {
  status: number;
  data?: T;
  detail?: { msg?: string }[];
}

export async function fetchWithRetry<T = unknown>(
  url: string,
  payload: unknown,
  retries = 3,
): Promise<AxiosResponse<T> | null> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await axios.post<T>(url, payload, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
    } catch {
      if (attempt === retries) return null;
    }
  }
  return null;
}
