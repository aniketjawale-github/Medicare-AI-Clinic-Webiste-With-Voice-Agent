import { User } from '../types';

const AUTH_KEY = 'medicare_auth_token';

// Mock Admin Credentials
const MOCK_ADMIN = {
  username: 'admin',
  password: 'password123' // In production, verify bcrypt hash on server
};

export function login(username: string, password: string): Promise<User> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (username === MOCK_ADMIN.username && password === MOCK_ADMIN.password) {
        const user: User = {
          id: 'admin-1',
          username: 'admin',
          role: 'ADMIN',
          token: 'mock-jwt-token-xyz-123'
        };
        sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
        resolve(user);
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 800);
  });
}

export function logout() {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.reload();
}

export function getCurrentUser(): User | null {
  const data = sessionStorage.getItem(AUTH_KEY);
  return data ? JSON.parse(data) : null;
}

export function isAuthenticated(): boolean {
  return !!sessionStorage.getItem(AUTH_KEY);
}