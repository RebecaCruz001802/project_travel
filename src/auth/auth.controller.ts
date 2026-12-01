import { Controller, Post, Body, Patch, Param, Res, Get } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiTags } from '@nestjs/swagger';
import { TOKEN_NAME } from './constants/jwt.constants';
import { Auth } from './decorators/auth.decorator';
import { ROLES } from './constants/roles.constants';
import { UserData } from './decorators/user.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  signup(@Body() createUserDto: CreateUserDto) {
    return this.authService.registerUser(createUserDto);
  }

  @Post('login')
  async login(@Body() loginUserDto: LoginUserDto,
    @Res({ passthrough: true }) response: Response) {
    const token = await this.authService.loginUser(loginUserDto);
    response.cookie(TOKEN_NAME, token, {
      httpOnly: false,
      secure: true,
      sameSite: 'none',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });
    return;
  }

  // Devuelve los datos del usuario que tiene la sesión (correo y roles)
  @Auth(ROLES.CUSTOMER)
  @Get('me')
  me(@UserData() user: any) {
    return user;
  }

  // Solo el administrador puede cambiar roles o contraseñas de otros usuarios
  @Auth()
  @Patch('/:email')
  updateUser(
    @Param('email') userEmail: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.authService.updateUser(userEmail, updateUserDto);
  }
}
