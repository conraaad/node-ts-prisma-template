
export class UserNotExistsError extends Error {

  constructor(
    message: string = 'User already exists'
  ) {
    super(message);
    this.name = 'UserAlreadyExistsError';
  }
}
