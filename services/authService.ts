// Сервис для работы с аутентификацией
const API_BASE_URL = 'http://localhost:3001/api';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

class AuthService {
  private token: string | null = null;

  constructor() {
    // Восстанавливаем токен из localStorage при инициализации
    this.token = localStorage.getItem('token');
  }

  // Получить текущий токен
  getToken(): string | null {
    return this.token;
  }

  // Установить токен
  setToken(token: string): void {
    this.token = token;
    localStorage.setItem('token', token);
  }

  // Очистить токен
  clearToken(): void {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Проверить, авторизован ли пользователь
  isAuthenticated(): boolean {
    return !!this.token;
  }

  // Получить заголовки с авторизацией
  getAuthHeaders(): HeadersInit {
    return this.token
      ? { 'Authorization': `Bearer ${this.token}`, 'Content-Type': 'application/json' }
      : { 'Content-Type': 'application/json' };
  }

  // Вход в систему
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка при входе');
    }

    this.setToken(data.token);
    return data;
  }

  // Регистрация
  async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка при регистрации');
    }

    this.setToken(data.token);
    return data;
  }

  // Выход из системы
  logout(): void {
    this.clearToken();
  }

  // Получить профиль пользователя
  async getProfile(): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      headers: this.getAuthHeaders(),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка при получении профиля');
    }

    return data.user;
  }

  // Обновить профиль пользователя
  async updateProfile(userData: {
    firstName: string;
    lastName: string;
    email: string;
  }): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка при обновлении профиля');
    }

    return data.user;
  }

  // Проверить токен и получить профиль
  async validateToken(): Promise<User | null> {
    if (!this.token) return null;

    try {
      return await this.getProfile();
    } catch (error) {
      // Если токен недействителен, очищаем его
      this.clearToken();
      return null;
    }
  }
}

export const authService = new AuthService();
