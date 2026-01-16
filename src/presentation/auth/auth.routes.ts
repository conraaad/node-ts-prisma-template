
import { Router } from "express";

import { AuthController } from "./auth-controller";
import { AuthService } from "../../domain/use-cases/auth-service";
import { PostgresUserRepository } from "../../infrastructure/repositories/postgres-user-repo-repo-impl";
import { EmailService } from "../email/email-service";
import { envs } from "../../config/envs";

export class AuthRoutes {

  static get routes(): Router {

    const router = Router();

    const authController = new AuthController(
      new AuthService(
        new PostgresUserRepository(),
        new EmailService(
          envs.MAILER_SERVICE,
          envs.MAILER_EMAIL,
          envs.MAILER_SECRET_KEY,
        )
      )
    );

    router.post('/login', authController.login);
    router.post('/register', authController.register);
    router.get('/validate-email/:token', authController.validateEmail);
    router.post('/token/refresh', authController.refreshToken);

    return router;
  }

}