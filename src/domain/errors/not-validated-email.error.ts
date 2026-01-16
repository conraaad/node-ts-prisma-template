
export class NotValidatedEmailError extends Error {

  constructor(
    message: string = 'Email not validated'
  ) {
    super(message);
    this.name = 'NotValidatedEmailError';
  }
}

