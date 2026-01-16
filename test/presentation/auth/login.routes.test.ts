import request from "supertest";

import { AppRoutes } from "../../../src/presentation/routes";
import { envs } from "../../../src/config/envs";
import { prisma } from "../../../src/infrastructure/data/postgres";
import { Server } from "../../../src/presentation/server";
import { BcryptPasswordManager, PasswordManager, TokenManager } from "../../../src/config/plugins";

describe("Integration test: Login User API Endpoint: POST /api/auth/login", () => {

  const passwordManager: PasswordManager = new BcryptPasswordManager();
  
  const testServer = new Server({
    env: 'test',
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


  test("POST /api/auth/login with empty email should return 400", async () => {

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/login")
      .send({ email: ""})
      .expect(400);

    expect(body).toEqual({ message: 'Missing email field' });

  });

  test("POST /api/auth/login with invalid email should return 400", async () => {
    const { body } = await request(testServer.appForTest)
      .post("/api/auth/login")
      .send({ email: "invalid-email"})
      .expect(400);

    expect(body).toEqual({ message: 'Invalid email field' });

  });

  test("POST /api/auth/login with empty password should return 400", async () => {
    const { body } = await request(testServer.appForTest)
      .post("/api/auth/login")
      .send({ email: "user@example.com", password: ""})
      .expect(400);

    expect(body).toEqual({ message: 'Missing password field' });

  });

  test("POST /api/auth/login with not registered email should return 401", async () => {

    const user = await prisma.user.create({
      data: {
        email: userSample.email,
        passwordHash: await passwordManager.hash(userSample.password),
      }
    });

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/login")
      .send({ email: "notregistered@example.com", password: "somepassword" })
      .expect(401);

    expect(body).toEqual({ message: 'Invalid email or password'});

  });

  test("POST /api/auth/login with wrong password should return 401", async () => {

    const user = await prisma.user.create({
      data: {
        email: userSample.email,
        passwordHash: await passwordManager.hash(userSample.password),
      }
    });

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/login")
      .send({ email: userSample.email, password: "wrongpassword" })
      .expect(401);

    expect(body).toEqual({ message: 'Invalid email or password'});

  });

  test("POST /api/auth/login should return 200 and grant access", async () => {

    const user = await prisma.user.create({
      data: {
        email: userSample.email,
        passwordHash: await passwordManager.hash(userSample.password),
        emailValidated: true,
        refreshToken: {
          create: {
            token: 'sometoken',
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          }
        }
      }
    });

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/login")
      .send(userSample)
      .expect(200);

    expect(body).toEqual({
      tokens: {
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        expiresIn: expect.any(Number),
      },
      user: {
        id: expect.any(Number),
        email: userSample.email,
        img: null
      }
    });

    const decoded = TokenManager.verifyJwt(body.tokens.accessToken);
    expect(decoded).toEqual({
      obj: user.id,
      email: user.email,
      exp: expect.any(Number),
      iat: expect.any(Number),
    })

  });

});
