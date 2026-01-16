import { Router } from "express";
import { AuthRoutes } from "./auth/auth.routes";
// import { AuthMiddleware } from "./middlewares/auth.middleware";

//* Rutes globals de l'aplicació

export class AppRoutes {

  static get routes(): Router {

    const router = Router();

    router.get('/api/health', (req, res) => {
      res.status(200).json({ status: 'OK' });
    });

    // router.use('/api/todos', [AuthMiddleware.authenticate], TodosRoutes.routes);
    router.use('/api/auth', AuthRoutes.routes);

    return router;
  }

}