import api from './api';
import type { AuthResponse, LoginRequest, RegisterRequest, User, ApiResponse } from '../types';

export const authService = {
  /**
   * Login with email and password
   */
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      const response = await api.post<any>('/api/auth/login', credentials);
      // Backend returns: {access_token, token_type, expires_in}
      // We need to transform it to match AuthResponse: {user, token}
      const { access_token } = response.data;

      // Store token
      localStorage.setItem('authToken', access_token);

      // Fetch user info with the token
      const userResponse = await api.get<any>('/api/auth/me');
      const user = userResponse.data;

      // Store user
      localStorage.setItem('authUser', JSON.stringify(user));

      return {
        user,
        token: access_token
      };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Invalid email or password'
      );
    }
  },

  /**
   * Register a new user account
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
      return response.data.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      const fieldErrors = error.response?.data?.errors;

      if (fieldErrors) {
        // Return the first validation error message
        const firstErrorField = Object.keys(fieldErrors)[0];
        const firstError = fieldErrors[firstErrorField][0];
        throw new Error(firstError);
      }

      throw new Error(errorMessage);
    }
  },

  /**
   * Logout and invalidate token
   */
  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Even if logout fails on server, we still clear local storage
      console.warn('Logout request failed:', error);
    } finally {
      // Always clear local storage
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
    }
  },

  /**
   * Get current user profile
   */
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await api.get<ApiResponse<User>>('/auth/me');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to fetch user profile'
      );
    }
  },

  /**
   * Refresh authentication token
   */
  refreshToken: async (): Promise<AuthResponse> => {
    try {
      const response = await api.post<ApiResponse<AuthResponse>>('/auth/refresh');
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to refresh token'
      );
    }
  },

  /**
   * Request password reset
   */
  requestPasswordReset: async (email: string): Promise<void> => {
    try {
      await api.post('/auth/password-reset', { email });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to send password reset email'
      );
    }
  },

  /**
   * Reset password with token
   */
  resetPassword: async (token: string, password: string): Promise<void> => {
    try {
      await api.post('/auth/password-reset/confirm', {
        token,
        password,
      });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to reset password'
      );
    }
  },

  /**
   * Verify email address
   */
  verifyEmail: async (token: string): Promise<void> => {
    try {
      await api.post('/auth/verify-email', { token });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to verify email'
      );
    }
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<User>): Promise<User> => {
    try {
      const response = await api.put<ApiResponse<User>>('/auth/profile', data);
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to update profile'
      );
    }
  },

  /**
   * Change password
   */
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        'Failed to change password'
      );
    }
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('authUser');
    return !!(token && user);
  },

  /**
   * Get stored authentication token
   */
  getToken: (): string | null => {
    return localStorage.getItem('authToken');
  },

  /**
   * Get stored user data
   */
  getStoredUser: (): User | null => {
    try {
      const userStr = localStorage.getItem('authUser');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },
};