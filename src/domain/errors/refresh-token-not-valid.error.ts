
export class RefreshTokenNotValidError extends Error {

  constructor(
    message: string = 'Refresh token not valid'
  ) {
    super(message);
    this.name = 'RefreshTokenNotValidError';
  }
}

