export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

const safeJson = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const apiFetch = async <T>(input: string, init: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'}${input}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {})
    }
  });

  const payload = await safeJson(response);

  if (!response.ok) {
    if (response.status === 401 && !window.location.pathname.startsWith('/login')) {
      window.location.assign('/login');
    }

    throw new ApiError(
      typeof payload === 'object' && payload && 'error' in payload ? String((payload as { error: string }).error) : 'Request failed',
      response.status,
      payload
    );
  }

  return payload as T;
};
