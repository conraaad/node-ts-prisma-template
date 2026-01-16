
export class JwtNotValidError extends Error {

  constructor(
    message: string = 'JWT not valid'
  ) {
    super(message);
    this.name = 'JwtNotValidError';
  }
}
