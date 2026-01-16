import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

import { BcryptPasswordManager, TokenManager } from "../../../config/plugins";
import { User, UserRole } from "../../../domain/entities/user.entity";
import { UserRepository } from "../../../domain/repositories/user.repository";
import { PostgresUserRepository } from "../../repositories/postgres-user-repo-repo-impl";


// Readline for user confirmation
async function askConfirmation(question: string): Promise<boolean> {
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question(`${question} (y/n): `);
  rl.close();
  return answer.toLowerCase() === 'y' || answer.toLowerCase() === 's';
}

class Seeder {

  private readonly usersTemplates = [
    { email: 'admin@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.ADMIN },
    { email: 'user1@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.USER },
    { email: 'user2@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.USER },
    { email: 'user3@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.USER },
    { email: 'user4@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.USER },
    { email: 'user5@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.USER },
    { email: 'user6@example.com', passwordHash: 'test1234', emailValidated: true, role: UserRole.USER },
  ];

  private readonly passwordManager = new BcryptPasswordManager();

  private users: User[] = [];

  constructor(
    private readonly userRepository: UserRepository,
  ) {}

  private async mapUserTemplatesToUsers(): Promise<void> {

    for (const userTemplate of this.usersTemplates) {
      const passwordHash = await this.passwordManager.hash(userTemplate.passwordHash);
      const user: User = User.create({
        email: userTemplate.email,
        passwordHash: passwordHash,
        role: userTemplate.role,
      });
      user.emailValidated = userTemplate.emailValidated;
      this.users.push(user);
    }

    Promise.resolve();
  }

  private async seedUsers(): Promise<void> {

    await this.mapUserTemplatesToUsers();

    await Promise.all(
      this.users.map(async (user, index) => {
        const refreshTokenOptions = TokenManager.generateRefreshToken();
        this.users[index] = await this.userRepository.save(user, refreshTokenOptions);
      })
    );

    console.log(`Seeded ${this.users.length} users`);

  }

  public async seed() {
    console.log('Seeding data...');
    
    const shouldDelete = await askConfirmation('Do you want to delete existing DB data before seeding? This action is irreversible');

    if (shouldDelete) {
      console.log('Deleting existing data...');
      await this.userRepository.deleteAllUsers();
      console.log('Database cleared');
    }

    await this.seedUsers();
    
    console.log('Seeding completed successfully!');
  }

}

(() => {
  const seeder = new Seeder(
    new PostgresUserRepository(),
  );

  try {
    seeder.seed();
  } catch (error: any) {
    console.error('Seeding failed: ', error);
  }

})();
