import axios from 'axios';
import { Statement, StatementDetailResponse, Transaction } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer token to all requests whenever access_token exists
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch global 401 Unauthorized errors and force redirect to /login
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('access_token');
      if (
        window.location.pathname !== '/login' &&
        !window.location.pathname.includes('/auth')
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export interface UserProfileData {
  id: number;
  email: string;
  full_name?: string;
  is_active: boolean;
  created_at: string;
}

export const api = {
  // Health check
  checkHealth: async () => {
    const response = await apiClient.get('/');
    return response.data;
  },

  // User Registration (/api/auth/register)
  register: async (email: string, password: string, fullName?: string) => {
    const response = await apiClient.post('/api/auth/register', {
      email,
      password,
      full_name: fullName,
    });
    return response.data;
  },

  // User Login (/api/auth/login)
  login: async (email: string, password: string) => {
    const response = await apiClient.post('/api/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  // Fetch authenticated user profile (/api/users/me)
  getUserMe: async () => {
    const response = await apiClient.get('/api/users/me');
    return response.data;
  },

  // Upload Statement PDF (/api/statements/upload)
  uploadStatement: async (file: File): Promise<StatementDetailResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/api/statements/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return response.data;
  },

  // Fetch Statements list (/api/statements)
  getStatements: async (): Promise<Statement[]> => {
    const response = await apiClient.get('/api/statements');
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return response.data;
  },

  // Fetch Statement Detail (/api/statements/{id})
  getStatementDetail: async (statementId: number | string): Promise<StatementDetailResponse> => {
    const response = await apiClient.get(`/api/statements/${statementId}`);
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return response.data;
  },

  // Alias for getStatementDetail
  getStatementById: async (statementId: number | string): Promise<StatementDetailResponse> => {
    const response = await apiClient.get(`/api/statements/${statementId}`);
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return response.data;
  },

  // Delete Statement (/api/statements/{id})
  deleteStatement: async (statementId: number | string): Promise<void> => {
    await apiClient.delete(`/api/statements/${statementId}`);
  },

  // Reclassify Transaction Category (/api/statements/transactions/{id}/reclassify)
  reclassifyTransaction: async (transactionId: number, category: string): Promise<Transaction> => {
    const response = await apiClient.patch(`/api/statements/transactions/${transactionId}/reclassify`, {
      category,
    });
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return response.data;
  },

  // Stream File Download (/api/statements/{id}/export?format=csv|excel)
  exportStatement: async (statementId: number | string, format: 'csv' | 'excel', filename: string) => {
    const response = await apiClient.get(`/api/statements/${statementId}/export`, {
      params: { format },
      responseType: 'blob',
    });

    const blob = new Blob([response.data], {
      type: format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const extension = format === 'csv' ? 'csv' : 'xlsx';
    const cleanName = filename.replace(/\.[^/.]+$/, '');
    link.setAttribute('download', `${cleanName}_transactions.${extension}`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
