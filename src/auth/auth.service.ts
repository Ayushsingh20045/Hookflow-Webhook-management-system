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
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
    private readonly refreshTokenService: RefreshTokensService,
  ) {}

  //register user
  async register(data: RegisterDto) {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (Buffer.byteLength(data.password, 'utf8') > 72) {
      throw new BadRequestException('Password is too long');
    }
    const existingUser = await this.userService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await this.userService.createUser({
      name,
      email,
      passwordHash,
    });
  } 

  //Login service

  async login(data: LoginDto) {
    const email = data.email.trim().toLowerCase();

    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    //Assigning Access and Refresh token

    const accessToken = await this.jwtService.signAsync({
      sub: String(user.id),
      email: user.email,
    });

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: String(user.id),
        email: user.email,
        type: 'refresh',
      },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      },
    );
    //Store hash refresh token for better security

    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

    const tokenFamilyId = randomUUID();

    await this.refreshTokenService.create({
      userId: user.id,
      tokenHash,
      tokenFamilyId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      accessToken,
      refreshToken,
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  //Refresh Method
  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }
    // 1. Verify JWT using the refresh-token secret
    let payload: {
      sub: string;
      email: string;
      type: string;
    };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // 2. Ensure this is a refresh token
    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }
    // 3. Hash received token
    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

    //4. Find token in database
    const storedToken = await this.refreshTokenService.findByHash(tokenHash);
    if (!storedToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    // 5. Detect reuse of an already revoked token
    if (storedToken.revokedAt) {
      await this.refreshTokenService.revokeFamily(storedToken.tokenFamilyId);

      throw new UnauthorizedException('Refresh token reuse detected');
    }
    // 6. Check database expiry
    if (storedToken.expiresAt.getTime() <= Date.now()) {
      await this.refreshTokenService.revoke(storedToken.id);

      throw new UnauthorizedException('Refresh token expired');
    }
    // 7. Generate new access token
    const accessToken = await this.jwtService.signAsync({
      sub: payload.sub,
      email: payload.email,
    });
    // 8. Generate replacement refresh token
    const newRefreshToken = await this.jwtService.signAsync(
      {
        sub: payload.sub,
        email: payload.email,
        type: 'refresh',
      },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      },
    );
    // 9. Save new refresh-token hash in same session family
    const newTokenHash = createHash('sha256')
      .update(newRefreshToken)
      .digest('hex');

    const rotatedToken = await this.refreshTokenService.rotateToken(
      storedToken.id,
      {
        userId: storedToken.userId,
        tokenHash: newTokenHash,
        tokenFamilyId: storedToken.tokenFamilyId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    );

    if (!rotatedToken) {
      await this.refreshTokenService.revokeFamily(storedToken.tokenFamilyId);

      throw new UnauthorizedException('Refresh token reuse detected');
    }

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  // Logout clear both access and refresh token

  async logout(refreshToken: string) {
    if (!refreshToken) {
      return { message: 'Logged out successfully' };
    }

    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        type: string;
      }>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      if (payload.type !== 'refresh') {
        return { message: 'Logged out successfully' };
      }

      const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

      const storedToken = await this.refreshTokenService.findByHash(tokenHash);

if (storedToken) {
  await this.refreshTokenService.revokeFamily(storedToken.tokenFamilyId);
}
    } catch {
      // Invalid or expired token: still clear client cookies.
    }

    return { message: 'Logged out successfully' };
  }

}
