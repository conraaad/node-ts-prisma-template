
export class CustomError extends Error {

  constructor(
    public readonly customMessage: string,
    public readonly statusCode: number
  ) {
    super(customMessage);
  }
}