import { ApiErrorResponse } from '@/types';
import { getMockResponse } from './mock-data';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
}

function buildHeaders(hasBody: boolean): HeadersInit {
  const headers: HeadersInit = {};
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function isUsingMock(): boolean {
  return !API_BASE_URL;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_store_id');
      localStorage.removeItem('admin_id');
      localStorage.removeItem('admin_username');
      window.location.href = '/login';
    }
    throw new Error('unauthorized');
  }

  if (!response.ok) {
    let errorMessage = 'unknown';
    try {
      const errorData: ApiErrorResponse = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } catch {
      // JSON 파싱 실패 시 기본 메시지 사용
    }

    if (response.status === 403) throw new Error('forbidden');
    if (response.status === 404) throw new Error('notFound');
    if (response.status >= 500) throw new Error('server');
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const apiClient = {
  async get<T>(path: string): Promise<T> {
    if (isUsingMock()) {
      return getMockResponse<T>('GET', path);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'GET',
      headers: buildHeaders(false),
    });
    return handleResponse<T>(response);
  },

  async post<T>(path: string, body?: unknown): Promise<T> {
    if (isUsingMock()) {
      return getMockResponse<T>('POST', path, body);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: buildHeaders(!!body),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(response);
  },

  async put<T>(path: string, body?: unknown): Promise<T> {
    if (isUsingMock()) {
      return getMockResponse<T>('PUT', path, body);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers: buildHeaders(!!body),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(response);
  },

  async delete<T>(path: string): Promise<T> {
    if (isUsingMock()) {
      return getMockResponse<T>('DELETE', path);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      headers: buildHeaders(false),
    });
    return handleResponse<T>(response);
  },

  async uploadFile<T>(path: string, file: File): Promise<T> {
    if (isUsingMock()) {
      return getMockResponse<T>('POST', path, { file: file.name });
    }

    const formData = new FormData();
    formData.append('file', file);

    const token = getToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse<T>(response);
  },

  getSSEUrl(): string | null {
    if (isUsingMock()) return null;
    const token = getToken();
    const storeId = localStorage.getItem('admin_store_id');
    if (!token || !storeId) return null;
    return `${API_BASE_URL}/api/admin/sse/orders?token=${token}`;
  },

  isUsingMock,
};

export function getApiErrorMessage(
  error: unknown,
  locale: string = 'ko',
): string {
  const messages: Record<string, Record<string, string>> = {
    ko: {
      network: '서버에 연결할 수 없습니다',
      unauthorized: '인증이 만료되었습니다. 다시 로그인해 주세요',
      forbidden: '접근 권한이 없습니다',
      notFound: '요청한 데이터를 찾을 수 없습니다',
      server: '서버 오류가 발생했습니다',
      unknown: '알 수 없는 오류가 발생했습니다',
    },
    en: {
      network: 'Cannot connect to server',
      unauthorized: 'Session expired. Please login again',
      forbidden: 'Access denied',
      notFound: 'Requested data not found',
      server: 'Server error occurred',
      unknown: 'An unknown error occurred',
    },
  };

  const lang = messages[locale] || messages['ko'];

  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return lang['network'];
  }

  if (error instanceof Error) {
    return lang[error.message] || lang['unknown'];
  }

  return lang['unknown'];
}
