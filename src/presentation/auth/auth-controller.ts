
import { Request, Response } from 'express';
import { LoginUserDto, RefreshTokenReqDto, RegisterUserDto } from '../../domain/dtos';
import { AuthService } from '../../domain/use-cases/auth-service';
import { CustomError } from '../../domain/errors';


export class AuthController {

  constructor(
    private readonly authService: AuthService
  ) {}

  // Si arriba un CustomError el passa, si no, retorna un 500
  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError) return res.status(error.statusCode).json({ message: error.message });
    return res.status(500).json({ message: 'Internal server error' });
  }

  public login = (req: Request, res: Response) => {
    const [error, loginUserDto] = LoginUserDto.create(req.body);

    if (error) {
      return res.status(400).json({ message: error });
    }

    this.authService.loginUser(loginUserDto!)
      .then((userDto) => res.status(200).json(userDto))
      .catch((err) => this.handleError(err, res));

  };

  public register = (req: Request, res: Response) => {

    const [error, registerUserDto] = RegisterUserDto.create(req.body);

    if (error) {
      return res.status(400).json({ message: error });
    }

    this.authService.registerUser(registerUserDto!)
      .then((userDto) => res.status(201).json(userDto))
      .catch((err) => this.handleError(err, res));

  };

  public validateEmail = (req: Request, res: Response) => {
    const { token } = req.params;

    this.authService.validateEmail(token)
      .then(() => res.status(200).json({ message: 'Email validated successfully' }))
      .catch((err) => this.handleError(err, res));
  }

  public refreshToken = (req: Request, res: Response) => {
    const [error, refreshToken] = RefreshTokenReqDto.create(req.body);

    if (error) {
      return res.status(400).json({ message: error });
    }

    this.authService.refreshToken(refreshToken!)
      .then((tokenDto) => res.status(200).json(tokenDto))
      .catch((err) => this.handleError(err, res));

  };
}