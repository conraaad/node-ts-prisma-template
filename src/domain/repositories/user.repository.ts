import { User, UserRole } from "../entities/user.entity";

export interface RefreshTokenOptions {
  refreshToken: string;
  expiresAt: Date;
}

export interface UserRepository {

  save(user: User, refreshTokenOptions: RefreshTokenOptions): Promise<User>
  findById(id: string): Promise<User>;
  findByEmail(email: string): Promise<User>;
  validateEmailByEmail(email: string): Promise<void>;
  checkIfEmailValidated(email: string): Promise<boolean>;
  refreshTokenByUser(userId: string, refreshTokenOptions: RefreshTokenOptions): Promise<void>;
  refreshTokenByToken(token: string, refreshTokenOptions: RefreshTokenOptions): Promise<{userId: string, email: string, role: UserRole}>;
  checkRefreshToken(refreshToken: string): Promise<boolean>;

  deleteAllUsers(): Promise<void>;
}
