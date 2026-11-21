/**
 * PAWIN API Client
 * Connects frontend to FastAPI backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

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
      'Accept': 'application/json',
      ...options.headers,
    };

    if (!(options.body instanceof FormData) && !(headers as any)['Content-Type']) {
      (headers as any)['Content-Type'] = 'application/json';
    }

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json();

      if (!response.ok) {
        let message = data.detail;
        if (Array.isArray(message)) {
          message = message
            .map((e: any) => e.msg || JSON.stringify(e))
            .join('; ');
        } else if (message && typeof message !== 'string') {
          message = JSON.stringify(message);
        }
        return {
          error: message || `HTTP error! status: ${response.status}`,
          message: data.message,
        };
      }

      return { data };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Authentication
  async register(data: any) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  async login(email: string, password: string) {
    // FastAPI OAuth2PasswordRequestForm expects form data
    const formData = new URLSearchParams();
    formData.append('username', email); // OAuth2 uses 'username' field
    formData.append('password', password);

    const response = await this.request<{ access_token: string; token_type: string }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });

    if (response.data?.access_token) {
      this.token = response.data.access_token;
      localStorage.setItem('auth_token', response.data.access_token);
      await this.verifyToken(); // Fetch and store user profile
      // Notify the app that auth state has changed
      window.dispatchEvent(new CustomEvent('authChange'));
    }

    return response;
  }

  async verifyToken() {
    const response = await this.request<any>('/auth/me');
    if (response.data) {
      localStorage.setItem('user', JSON.stringify(response.data));
    } else {
      this.token = null;
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    }
    return response;
  }

  async logout() {
    this.token = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    // Notify the app that auth state has changed
    window.dispatchEvent(new CustomEvent('authChange'));
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  async setPassword(password: string) {
    return this.request('/auth/set-password', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  async exchangeCode(code: string) {
    return this.request<{ access_token: string; token_type: string }>('/auth/exchange-code', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
  }

  // Applications (Join Modal)
  async submitApplication(data: { full_name: string; email: string; interest_type: string; message?: string }) {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  async getMyApplication() { return this.request<any[]>('/applications/me'); }

  async getApplications() {
    return this.request<any[]>('/applications');
  }

  // Contact Messages
  async submitContactMessage(data: { full_name: string; email: string; subject: string; message: string; }) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getContactMessages() {
    return this.request<any[]>('/contact');
  }

  // Admin Methods
  async getEvents() { return this.request<any[]>('/events'); }
  async submitEvent(data: any) { return this.request('/events', { method: 'POST', body: JSON.stringify(data) }); }
  async updateEvent(id: number, data: any) { return this.request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
  async deleteEvent(id: number) { return this.request(`/events/${id}`, { method: 'DELETE' }); }
  async getUsers() { return this.request<any[]>('/users'); }
  async createUser(data: any) { return this.request('/users', { method: 'POST', body: JSON.stringify(data) }); }
  async updateUser(id: string, data: any) { return this.request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  async deleteUser(id: string) { return this.request(`/users/${id}`, { method: 'DELETE' }); }
  async getLogs() { return this.request<any[]>('/audit'); }
  async submitLog(email: string, action: string, status: string, ip?: string, ua?: string) {
    return this.request('/audit', {
      method: 'POST',
      body: JSON.stringify({ user_email: email, action, status, ip_address: ip, user_agent: ua }),
    });
  }
  async getMedia() { return this.request<any[]>('/content'); }
  async updateMedia(id: string, value: string) { return this.request('/content', { method: 'POST', body: JSON.stringify({id, content_value: value})}); }
  async deleteMedia(id: string) { return this.request(`/content/${id}`, { method: 'DELETE' }); }
  async deleteApplication(id: number) { return this.request(`/applications/${id}`, { method: 'DELETE' }); }
  async updateApplication(id: number, data: { status?: string }) { return this.request(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify(data) }); }
  async deleteMessage(id: number) { return this.request(`/contact/${id}`, { method: 'DELETE' }); }
  async processMessage(id: number) { return this.request(`/contact/${id}/process`, { method: 'PATCH' }); }
  async getMoments() { return this.request<any[]>('/moments'); }
  async getAdminMoments() { return this.request<any[]>('/moments/all'); }
  async createMoment(data: any) { return this.request('/moments', { method: 'POST', body: JSON.stringify(data) }); }
  async updateMoment(id: number, data: any) { return this.request(`/moments/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
  async deleteMoment(id: number) { return this.request(`/moments/${id}`, { method: 'DELETE' }); }
  async updateProfile(data: any) { return this.request('/profile', { method: 'PATCH', body: JSON.stringify(data) }); }
  async getNotifications() { return this.request<any[]>('/notifications'); }
  async createNotification(data: { title: string; message: string }) { return this.request('/notifications', { method: 'POST', body: JSON.stringify(data) }); }
  async deleteNotification(id: number) { return this.request(`/notifications/${id}`, { method: 'DELETE' }); }

  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    
    const headers: HeadersInit = {};
    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${this.baseUrl}/upload`, {
        method: 'POST',
        headers,
        body: formData
      });
      const data = await response.json();
      if (!response.ok) return { error: data.detail || 'Upload failed' };
      return { data };
    } catch (err) {
      return { error: 'Network error during upload' };
    }
  }
}

export const api = new ApiClient(API_BASE_URL);
export type { ApiResponse };
