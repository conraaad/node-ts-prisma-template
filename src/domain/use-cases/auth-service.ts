
import { BcryptPasswordManager, TokenManager, PasswordManager } from "../../config/plugins";
import { CustomError, JwtNotValidError, NotValidatedEmailError, RefreshTokenNotValidError, UserAlreadyExistsError, UserNotExistsError } from "../errors";
import { EmailService } from "../../presentation/email/email-service";
import { envs } from "../../config/envs";
import { getValidationEmailTemplate } from "../../presentation/email";
import { LoginUserDto, RefreshTokenReqDto, RefreshTokenResponseDto, RegisterUserDto, UserLoginResponseDto, UserRegisterResponseDto } from "../dtos";
import { User } from "../entities/user.entity";
import { UserRepository } from "../repositories/user.repository";

export class AuthService {

  private readonly passwordManager: PasswordManager = new BcryptPasswordManager();

  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}

  public async registerUser(registerUserDto: RegisterUserDto): Promise<UserRegisterResponseDto> {
   
    try {

      const passwordHash = await this.passwordManager.hash(registerUserDto.password);

      const user: User = User.create({
        email: registerUserDto.email,
        passwordHash: passwordHash,
      });

      const refreshTokenOptions = TokenManager.generateRefreshToken();

      const newUser = await this.userRepository.save(user, refreshTokenOptions);

      const { token: accessToken, expiresIn } = TokenManager.generateJwt({ obj: newUser.id!, email: newUser.email, role: newUser.role });

      await this.sendValidationEmail(newUser.email);
      
      const response: UserRegisterResponseDto = {
        tokens: {
          accessToken: accessToken,
          refreshToken: refreshTokenOptions.refreshToken,
          expiresIn: expiresIn,
        },
        user: {
          id: newUser.id!,
          email: newUser.email,
          emailValidated: newUser.emailValidated,
          role: newUser.role,
          img: newUser.img,
        }
      };

      return response;

    } catch (error: any) {
      if (error instanceof UserAlreadyExistsError) {
        throw new CustomError('User with this email already exists', 409);
      }
      throw error;
    }
  }

  public async loginUser(loginUserDto: LoginUserDto): Promise<UserLoginResponseDto> {

    try {
      const user = await this.userRepository.findByEmail(loginUserDto.email);

      const isPasswordValid = await this.passwordManager.compare(loginUserDto.password, user!.passwordHash);
      if (!isPasswordValid) throw new CustomError('Invalid email or password', 401);

      // Generate new refresh token
      const refreshTokenOptions = TokenManager.generateRefreshToken();
      await this.userRepository.refreshTokenByUser(user.id!, refreshTokenOptions);

      const { token: accessToken, expiresIn } = TokenManager.generateJwt({ obj: user!.id, email: user!.email, role: user!.role });

      //! Comprovar si l'email està validat - OPCIONAL {

      const isEmailValidated = await this.userRepository.checkIfEmailValidated(user.email);
      if (!isEmailValidated) throw new NotValidatedEmailError();

      //! }

      const response: UserLoginResponseDto = {
        tokens: {
          accessToken: accessToken,
          refreshToken: refreshTokenOptions.refreshToken,
          expiresIn: expiresIn,
        },
        user: {
          id: user!.id!,
          email: user!.email,
          img: user!.img,
        }
      };

      return response;

    } catch (error) {
      if (error instanceof UserNotExistsError) throw new CustomError('Invalid email or password', 401);
      if (error instanceof NotValidatedEmailError) throw new CustomError('Email not validated. Look for the validation email in your inbox.', 403);
      throw error;
    }
    
  }

  public async validateEmail(token: string): Promise<void> {
    try {
      const { email } = TokenManager.verifyJwt(token);

      await this.userRepository.validateEmailByEmail(email);

    } catch (error) {
      if (error instanceof JwtNotValidError) throw new CustomError('Invalid or expired token', 400);
      if (error instanceof UserNotExistsError) throw new CustomError('User does not exist', 404);
      throw error;
    }
    
  }

  public async refreshToken(refreshTokenDto: RefreshTokenReqDto): Promise<RefreshTokenResponseDto> {
    try {
      const isTokenValid = await this.userRepository.checkRefreshToken(refreshTokenDto.refreshToken);
      if (!isTokenValid) throw new RefreshTokenNotValidError();
      
      const newRefreshTokenOptions = TokenManager.generateRefreshToken();
      const { userId, email, role } = await this.userRepository.refreshTokenByToken(refreshTokenDto.refreshToken, newRefreshTokenOptions);

      const { token: accessToken, expiresIn } = TokenManager.generateJwt({ obj: userId, email: email, role: role });

      return {
        accessToken: accessToken,
        refreshToken: newRefreshTokenOptions.refreshToken,
        expiresIn: expiresIn,
      }

    } catch (error) {
      if (error instanceof RefreshTokenNotValidError) throw new CustomError("Invalid refresh token", 401);
      throw error;
    }
  }

  private async sendValidationEmail(toEmail: string): Promise<void> {
    const { token } = TokenManager.generateJwt({ email: toEmail }, '2h');
    const validationLink = `${envs.WEB_SERVER_URL}/auth/validate-email/${token}`;

    const htmlBody = getValidationEmailTemplate({ 
      userName: toEmail.split('@')[0],
      tokenUrl: validationLink,
      expirationHours: 2          // Indica en el correu que el link expira en 2 hores
    });
    
    const options = {
      to: toEmail,
      subject: 'Validate your email',
      htmlBody: htmlBody,
    };

    await this.emailService.sendEmail(options);

  }

}
