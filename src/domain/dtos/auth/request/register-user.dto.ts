
import { regularExps } from "../../../../config/regexs";

export class RegisterUserDto {

  private constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, RegisterUserDto?] {
    const { email, password } = props;

    if (!email || email.trim() === '') return ['Missing email field', undefined];
    if (typeof email !== 'string' || !regularExps.email.test(email)) return ['Invalid email field', undefined];

    if (!password || typeof password !== 'string' || password.trim() === '') return ['Missing password field', undefined];
    if (password.length < 6) return ['Password must be at least 6 characters long', undefined];

    return [undefined, new RegisterUserDto(email, password)];
  }
}