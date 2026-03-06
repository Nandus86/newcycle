export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserDetailResponse {
  user: User;
}

export interface AuthResponse {
  token: string;
}
