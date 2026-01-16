import { User, UserRole } from "../../domain/entities/user.entity";
import { UserNotExistsError } from "../../domain/errors";
import { UserAlreadyExistsError } from "../../domain/errors/user-already-exists.error";
import { RefreshTokenOptions, UserRepository } from "../../domain/repositories/user.repository";
import { prisma } from "../data/postgres";


export class PostgresUserRepository implements UserRepository {
   
  public async save(user: User, refreshTokenOptions: RefreshTokenOptions): Promise<User> {
    try {
      const newUser = await prisma.user.create({
        data: {
          email: user.email,
          emailValidated: user.emailValidated,
          passwordHash: user.passwordHash,
          role: user.role,
          img: user.img,
          refreshToken: {
            create: {
              token: refreshTokenOptions.refreshToken,
              expiresAt: refreshTokenOptions.expiresAt,
            }
          }
        }
      });

      return User.fromObject(newUser);

    } catch (error: any) {
      if (error.code === 'P2002') throw new UserAlreadyExistsError();
      throw error;
    }
  }

  public async findById(id: string): Promise<User> {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: +id
        }
      });
      if (!user) {
        throw new UserNotExistsError();
      }
      return User.fromObject(user);
    } catch (error: any) {
      throw error;
    }
  }
  
  public async findByEmail(email: string): Promise<User> {
    try {
      const user = await prisma.user.findUnique({
        where: {
          email: email
        }
      });
      if (!user) {
        throw new UserNotExistsError();
      }
      return User.fromObject(user);
    } catch (error: any) {
      throw error;
    }
  }

  public async validateEmailByEmail(email: string): Promise<void> {
    try {
      await prisma.user.update({
        where: {
          email: email
        },
        data: {
          emailValidated: true
        }
      });
    } catch (error: any) {
      throw new UserNotExistsError();
    }
  }

  public async checkIfEmailValidated(email: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUniqueOrThrow({
        where: {
          email: email,
        }
      });
      return user.emailValidated;
    } catch (error: any) {
      if (error.code === 'P2025') throw new UserNotExistsError();
      throw error;
    }
  }

  public async refreshTokenByUser(userId: string, refreshTokenOptions: RefreshTokenOptions): Promise<void> {
    try {
      await prisma.refreshToken.update({
        where: {
          userId: +userId,
        },
        data: {
          token: refreshTokenOptions.refreshToken,
          expiresAt: refreshTokenOptions.expiresAt,
        }
      });
    } catch (error: any) {
      throw error;
    }
  }
  
  public async refreshTokenByToken(token: string, refreshTokenOptions: RefreshTokenOptions): Promise<{userId: string, email: string, role: UserRole}> {
    try {
      const updatedToken = await prisma.refreshToken.update({
        where: {
          token: token,
        },
        data: {
          token: refreshTokenOptions.refreshToken,
          expiresAt: refreshTokenOptions.expiresAt,
        }
      });
      const user = await prisma.user.findUniqueOrThrow({
        where: {
          id: updatedToken.userId,
        }
      });
      return { userId: user.id.toString(), email: user.email, role: user.role as UserRole};
    } catch (error: any) {
      throw error;
    }
  }

  public async checkRefreshToken(refreshToken: string): Promise<boolean> {
    try {
      const tokenRecord = await prisma.refreshToken.findUniqueOrThrow({
        where: {
          token: refreshToken,
        }
      });
      return tokenRecord.expiresAt > new Date();
    } catch (error: any) {
      if (error.code === 'P2025') return false;
      throw error;
    }
  }

  public async deleteAllUsers(): Promise<void> {
    try {
      await prisma.user.deleteMany();
    } catch (error) {
      throw error;
    }
  }
}
