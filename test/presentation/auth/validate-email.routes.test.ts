import request from "supertest";

import { AppRoutes } from "../../../src/presentation/routes";
import { envs } from "../../../src/config/envs";
import { prisma } from "../../../src/infrastructure/data/postgres";
import { Server } from "../../../src/presentation/server";
import { BcryptPasswordManager, PasswordManager, TokenManager } from "../../../src/config/plugins";
import { PostgresUserRepository } from "../../../src/infrastructure/repositories/postgres-user-repo-repo-impl";

describe("Integration test: Validate Email API Endpoint: GET /api/auth/validate-email/:token", () => {

  const passwordManager: PasswordManager = new BcryptPasswordManager();
  
  const testServer = new Server({
    env: envs.NODE_ENV,
    // env: 'test',
    port: envs.PORT,
    router: AppRoutes.routes,
  });

  beforeAll(async () => {
    await testServer.start();
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await testServer.stop();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  const userSample = { email: "user@example.com", password: "password123" };


  test("GET /api/auth/validate-email/:token with invalid token should return 400", async () => {

    const { body } = await request(testServer.appForTest)
      .get("/api/auth/validate-email/invalidtoken")
      .expect(400);

    expect(body).toEqual({ message: 'Invalid or expired token' });

  });

  test("GET /api/auth/validate-email/:token with valid token should return 200 and validate email", async () => {

    const validateEmailByEmailSpy = jest.spyOn(PostgresUserRepository.prototype, 'validateEmailByEmail').mockImplementation(() => Promise.resolve());

    const { token } = TokenManager.generateJwt({ email: userSample.email }, '1h');

    const { body } = await request(testServer.appForTest)
      .get(`/api/auth/validate-email/${token}`)
      .expect(200);

    expect(body).toEqual({ message: 'Email validated successfully' });

    expect(validateEmailByEmailSpy).toHaveBeenCalledWith(userSample.email);
  });

});
