import { Controller, Post, Body, Res } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { Response } from 'express';
import { PassThrough } from 'stream';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res:Response) {
   const result = await this.authService.login(body);
   //set cookie
   res.cookie('access_token',result.accessToken,{
    httpOnly:true,
    secure:process.env.NODE_ENV === 'production',
    sameSite:'lax',
    maxAge:15*60*1000,
    path:'/',
   })

return {
  message: 'Login successful',
  user: result.user,
};

  }
}
