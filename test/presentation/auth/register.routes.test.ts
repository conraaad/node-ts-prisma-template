import request from "supertest";

import { AppRoutes } from "../../../src/presentation/routes";
import { BcryptPasswordManager, TokenManager, PasswordManager } from "../../../src/config/plugins";
import { EmailService } from "../../../src/presentation/email";
import { envs } from "../../../src/config/envs";
import { prisma } from "../../../src/infrastructure/data/postgres";
import { Server } from "../../../src/presentation/server";

describe("Integration test: Register User API Endpoint: POST /api/auth/register", () => {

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

  afterEach(async () => {
    jest.clearAllMocks();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  const userSample = { email: "user@example.com", password: "password123" };


  test("POST /api/auth/register with empty email should return 400", async () => {

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/register")
      .send({ email: ""})
      .expect(400);

    expect(body).toEqual({ message: 'Missing email field' });

  });

  test("POST /api/auth/register with invalid email should return 400", async () => {

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/register")
      .send({ email: "invalid-email"})
      .expect(400);

    expect(body).toEqual({ message: 'Invalid email field' });

  });

  test("POST /api/auth/register with empty password should return 400", async () => {

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/register")
      .send({ email: "user@example.com", password: ""})
      .expect(400);

    expect(body).toEqual({ message: 'Missing password field' });

  });

  test("POST /api/auth/register with invalid password should return 400", async () => {

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/register")
      .send({ email: "user@example.com", password: "short"})
      .expect(400);

    expect(body).toEqual({ message: 'Password must be at least 6 characters long' });

  });

  test("POST /api/auth/register with already registered email should return 409", async () => {

    await prisma.user.create({
      data: {
        email: userSample.email,
        passwordHash: await passwordManager.hash(userSample.password),
      }
    });

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/register")
      .send(userSample)
      .expect(409);

    expect(body).toEqual({ message: 'User with this email already exists' });

  });

  test("POST /api/auth/register should return 201, create a new user and send verification email", async () => {

    const mockSendEmail = jest.spyOn(EmailService.prototype, 'sendEmail').mockImplementation(() => Promise.resolve());

    const { body } = await request(testServer.appForTest)
      .post("/api/auth/register")
      .send(userSample)
      .expect(201);

    expect(body).toEqual({
      tokens: {
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        expiresIn: expect.any(Number),
      },
      user: {
        id: expect.any(Number),
        email: userSample.email,
        emailValidated: false,
        role: "USER",
        img: null
      }
    });

    const decoded = TokenManager.verifyJwt(body.tokens.accessToken);

    expect(decoded).toEqual({
      obj: body.user.id,
      email: body.user.email,
      iat: expect.any(Number),
      exp: expect.any(Number),
    });

    expect(mockSendEmail).toHaveBeenCalledWith({
      to: userSample.email,
      subject: 'Validate your email',
      htmlBody: expect.any(String),
    });

  }, 10000);

});
