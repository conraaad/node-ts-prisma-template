
export class RefreshTokenReqDto {

  private constructor(
    public readonly refreshToken: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, RefreshTokenReqDto?] {
    const { refreshToken } = props;

    if (!refreshToken || typeof refreshToken !== 'string' || refreshToken.trim() === '') return ['Missing or invalid refreshToken field', undefined];

    return [undefined, new RefreshTokenReqDto(refreshToken)];
  }
}