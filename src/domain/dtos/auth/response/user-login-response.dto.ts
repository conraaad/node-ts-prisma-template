
export interface UserLoginResponseDto {
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
  user: {
    id: string;
    email: string;
    img?: string;
  };
}
