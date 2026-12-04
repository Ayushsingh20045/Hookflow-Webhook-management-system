import { Injectable, NestMiddleware, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request, Response, NextFunction } from 'express';

interface AuthPayload {
  sub: string;
  email: string;
}


@Injectable()

export class AuthMiddleware implements NestMiddleware{
constructor(private readonly jwtService:JwtService){}


async use(req:Request,res:Response, next:NextFunction){
    try {
        const token = req.cookies?.access_token;

        if(!token){
            throw new UnauthorizedException("Access token missing");
        }
        const payload = await this.jwtService.verifyAsync<AuthPayload>(token);
          console.log('Verified payload:', payload);
        req.user=payload;
        next();
    } catch (error:any) {
         console.log('JWT Error:', error.message);
         throw new UnauthorizedException('Invalid or expired access token');
    }
}
}