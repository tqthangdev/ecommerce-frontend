import { AxiosResponse } from "axios";
import { ApiResponse } from "./api";

export async function request<T>(
  promise: Promise<AxiosResponse<ApiResponse<T>>>,
  fallback?: T,
): Promise<T> {
  try {
    const res = await promise;

    return res.data.data ?? (fallback as T);
  } catch (error) {
    throw error;
  }
}

export async function requestRequired<T>(
  promise: Promise<AxiosResponse<ApiResponse<T>>>,
): Promise<T> {
  const response = await promise;

  if (!response.data?.success || response.data.data == null) {
    throw new Error(response.data?.message || "Request failed.");
  }

  return response.data.data;
}
