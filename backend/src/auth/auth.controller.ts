import { ProfileDto, PasswordDto } from './profile.dto';
import { Patch, Body, Controller, Get, Header, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { LoginDto } from './login.dto';
import { Public } from './public.decorator';
import { RegisterDto } from './register.dto';
import type { AuthenticatedUser } from './role';

@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('auth/register')
  register(@Body() input: RegisterDto) {
    return this.auth.register(input);
  }

  @Public()
  @Post('auth/login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }

  @Patch('me')
  update(@CurrentUser() user: AuthenticatedUser, @Body() body: ProfileDto) {
    return this.auth.updateProfile(user.id, body.displayName);
  }

  @Patch('me/password')
  password(@CurrentUser() user: AuthenticatedUser, @Body() body: PasswordDto) {
    return this.auth.changePassword(user.id, body.currentPassword, body.newPassword);
  }

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }
}
