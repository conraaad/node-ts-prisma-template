import bcrypt from 'bcrypt';

export interface PasswordManager {
  hash(password: string): Promise<string>;
  compare(password: string, storedHash: string): Promise<boolean>;
}

export class BcryptPasswordManager implements PasswordManager {
  // El "saltRounds" defineix el cost computacional. 
  // 10-12 és el valor recomanat actualment.
  private static readonly SALT_ROUNDS = 10;

  /**
   * Crea un hash a partir d'una contrasenya.
   * Bcrypt genera el salt i l'inclou dins del string resultant.
   */
  public async hash(password: string): Promise<string> {
    return await bcrypt.hash(password, BcryptPasswordManager.SALT_ROUNDS);
  }

  /**
   * Compara la contrasenya escrita per l'usuari amb el hash de la DB.
   */
  public async compare(password: string, storedHash: string): Promise<boolean> {
    return await bcrypt.compare(password, storedHash);
  }
}