const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

interface FetchOptions extends RequestInit {
  requireAuth?: boolean;
}

async function fetchApi(endpoint: string, options: FetchOptions = {}) {
  const { requireAuth = false, headers = {}, ...restOptions } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers as Record<string, string>,
  };

  if (requireAuth && typeof window !== "undefined") {
    const token = localStorage.getItem("hexbank-token");
    if (token) {
      requestHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: requestHeaders,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || "Something went wrong");
  }

  return data;
}

export const api = {
  auth: {
    onboard: (data: { name: string; email: string }) =>
      fetchApi("/auth/onboard", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    login: (data: { apiKey: string; apiSecret: string }) =>
      fetchApi("/auth/token", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getUser: (userId: string) =>
      fetchApi(`/auth/user/${userId}`),
  },
  identity: {
    insertBvn: (data: { bvn: string; firstName: string; lastName: string; dob: string; phone?: string }) =>
      fetchApi("/identity/insertBvn", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    insertNin: (data: { nin: string; firstName: string; lastName: string; dob: string }) =>
      fetchApi("/identity/insertNin", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    validateBvn: (data: { bvn: string }) =>
      fetchApi("/identity/validateBvn", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    validateNin: (data: { nin: string }) =>
      fetchApi("/identity/validateNin", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
  accounts: {
    create: (data: {
      kycType: "bvn" | "nin";
      kycID: string;
      dob: string;
    }) =>
      fetchApi("/account/create", {
        method: "POST",
        body: JSON.stringify(data),
        requireAuth: true,
      }),
    getAll: () =>
      fetchApi("/accounts", {
        requireAuth: true,
      }),
    getBalance: (accountNumber: string) =>
      fetchApi(`/account/balance/${accountNumber}`, {
        requireAuth: true,
      }),
    nameEnquiry: (accountNumber: string) =>
      fetchApi(`/account/name-enquiry/${accountNumber}`, {
        requireAuth: true,
      }),
  },
  transfers: {
    create: (data: {
      userId: string;
      from: string;
      to: string;
      amount: string;
    }) =>
      fetchApi("/transfer", {
        method: "POST",
        body: JSON.stringify(data),
        requireAuth: true,
      }),
    getAll: (userId: string) =>
      fetchApi(`/transfer?userId=${userId}`, {
        requireAuth: true,
      }),
    getById: (transactionId: string) =>
      fetchApi(`/transfer/${transactionId}`, {
        requireAuth: true,
      }),
  },
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};
