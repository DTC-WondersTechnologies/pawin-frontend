/**
 * PAWIN API Client
 * Connects frontend to PHP backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    
    // Get token from localStorage if available
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.error || `HTTP error! status: ${response.status}`,
          message: data.message,
        };
      }

      return { data };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Authentication
  async login(email: string, password: string) {
    const response = await this.request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.data?.token) {
      this.token = response.data.token;
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response;
  }

  async register(name: string, email: string, password: string) {
    const response = await this.request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });

    if (response.data?.token) {
      this.token = response.data.token;
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response;
  }

  async verifyToken() {
    return this.request<{ valid: boolean; user: any }>('/auth/verify');
  }

  logout() {
    this.token = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  // Applications (Join Modal)
  async submitApplication(data: {
    name: string;
    email: string;
    interest: string;
    message?: string;
  }) {
    return this.request<{ application_id: number; status: string }>('/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Content (for dynamic loading)
  async getInnovators() {
    return this.request<{ data: any[] }>('/content/innovators');
  }

  async getInvestors() {
    return this.request<{ data: any[] }>('/content/investors');
  }

  async getEvents() {
    return this.request<{ data: any[] }>('/content/events');
  }

  async getDeals() {
    return this.request<{ data: any[] }>('/content/deals');
  }

  // Health check
  async checkStatus() {
    return this.request<{
      status: string;
      database: string;
      php_version: string;
    }>('/status.php');
  }
}

// Create singleton instance
export const api = new ApiClient(API_BASE_URL);

// Export types
export type { ApiResponse };