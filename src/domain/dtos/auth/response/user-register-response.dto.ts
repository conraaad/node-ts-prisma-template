
export interface UserRegisterResponseDto {
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
  user: {
    id: string;
    email: string;
    emailValidated: boolean;
    role: string;
    img?: string;
  };
}
