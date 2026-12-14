import axios, { AxiosError } from "axios";

export type ApiValidationDetails = Record<string, string[] | undefined>;

interface ApiErrorResponse {
  error?: string;
  details?: ApiValidationDetails;
}

/**
 * Normalized API error thrown by the Axios response interceptor.
 */
export class ApiError extends Error {
  status: number;
  details?: ApiValidationDetails;

  constructor(
    message: string,
    status: number,
    details?: ApiValidationDetails
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 500;
    const data = error.response?.data;
    const message =
      data?.error ||
      error.message ||
      "An unexpected network error occurred.";

    return Promise.reject(new ApiError(message, status, data?.details));
  }
);
