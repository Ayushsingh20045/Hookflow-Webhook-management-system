import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'crypto';
import { RefreshTokensService } from '../refresh-tokens/refresh-tokens.service.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly userService:UsersService,
        private readonly jwtService:JwtService,
    ){}

    //register user
    async register(data:RegisterDto){
        const name = data.name.trim();
        const email = data.email.trim().toLowerCase()

        if(Buffer.byteLength(data.password,'utf8')>72){
            throw new BadRequestException('Password is too long');
        }
        const existingUser = await this.userService.findByEmail(email)
        if(existingUser){
            throw new ConflictException('Email already registered');

        }
        const passwordHash = await bcrypt.hash(data.password,12);

        const user = await this.userService.createUser({
            name,
            email,
            passwordHash
        })
    }

    //Login service

  async login(data:LoginDto){
    const email = data.email.trim().toLowerCase();

    const user = await this.userService.findByEmail(email);
    
      if (!user) {
        throw new UnauthorizedException('Invalid email or password');
      }

      const isPasswordValid = await bcrypt.compare(
        data.password,
        user.passwordHash,
    );
    if(!isPasswordValid){
        throw new UnauthorizedException("Invalid email or password");
    }
    const accessToken = await this.jwtService.signAsync({
        sub:String(user.id),
        email:user.email,
    });

    return {
        accessToken,
     message:'Login successful',
     user:{
    id:user.id,
    name:user.name,
    email:user.email,
 },
    };


  }
}
