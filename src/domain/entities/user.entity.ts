import { CustomError } from "../errors/custom.error";

interface UserCreationParams {
  email: string;
  passwordHash: string;
  role?: UserRole;
  img?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export class User {

  private constructor(
    public id: string | null,
    public email: string,
    public emailValidated: boolean,
    public passwordHash: string,
    public role: UserRole,
    public img?: string,
  ) {}

  // Per crear un usuari nou (per exemple, al registre)
  // L'ID és null perquè la BD encara no l'ha generat.
  static create(data: UserCreationParams): User {
    const { email, passwordHash, role = UserRole.USER, img } = data;
    
    if (!email) throw new CustomError('Missing email', 400);
    if (!passwordHash) throw new CustomError('Missing passwordHash', 400);

    return new User(null, email, false, passwordHash, role, img);
  }

  static fromObject( object: { [ key: string ]: any; } ) {
    const { id, email, emailValidated, passwordHash, role, img } = object;

    if (!id) {
      throw Error('Id missing');
    }

    if (!email) throw new CustomError('Missing email', 400);
    if (emailValidated === undefined) throw new CustomError('Missing emailValidated', 400);
    if (!passwordHash) throw new CustomError('Missing passwordHash', 400);
    if (!role) throw new CustomError('Missing role', 400);

    return new User(id, email, emailValidated, passwordHash, role, img);

  }


}