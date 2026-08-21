const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export type AuthUser = {
  id?: number;
  email: string;
  token?: string;
};

export type ApiMessage = {
  message?: string;
  status?: string;
};

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data === 'object' && data && 'message' in data
        ? String((data as ApiMessage).message)
        : `Request failed (${response.status})`,
    );
  }

  return data as T;
}

export function healthCheck() {
  return request<ApiMessage>('/health');
}

export function signup(email: string, password: string) {
  return request<AuthUser | string>('/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function login(email: string, password: string) {
  return request<AuthUser | string>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getProfile(token: string) {
  // Backend currently expects the raw JWT in the Authorization header.
  return request<ApiMessage>('/profile', {
    headers: {
      Authorization: token,
    },
  });
}
