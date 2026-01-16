
import { regularExps } from "../../../../config/regexs";

export class LoginUserDto {

  private constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, LoginUserDto?] {
    const { email, password } = props;

    if (!email || email.trim() === '') return ['Missing email field', undefined];
    if (typeof email !== 'string' || !regularExps.email.test(email)) return ['Invalid email field', undefined];

    if (!password || typeof password !== 'string' || password.trim() === '') return ['Missing password field', undefined];

    return [undefined, new LoginUserDto(email, password)];
  }
}