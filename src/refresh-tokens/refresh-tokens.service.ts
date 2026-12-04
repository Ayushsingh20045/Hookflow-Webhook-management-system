import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { Repository, IsNull } from 'typeorm';

@Injectable()
export class RefreshTokensService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  // Save a new refresh token

  async create(data: {
    userId: number;
    tokenHash: string;
    tokenFamilyId: string;
    expiresAt: Date;
  }) {
    const token = this.refreshTokenRepository.create(data);
    return this.refreshTokenRepository.save(token);
  }

  //Find token using its hash
  async findByHash(tokenHash: string) {
    return this.refreshTokenRepository.findOne({
      where: { tokenHash },
    });
  }

  // Revoke a token
  async revoke(id: number) {
    return this.refreshTokenRepository.update(
      { id, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  // Revoke all tokens belonging to a session
  async revokeFamily(tokenFamilyId: string) {
    return this.refreshTokenRepository.update(
      { tokenFamilyId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  //Rotate token

  async rotateToken(
    oldTokenId: number,
    newToken: {
      userId: number;
      tokenHash: string;
      tokenFamilyId: string;
      expiresAt: Date;
    },
  ) {
    return this.refreshTokenRepository.manager.transaction(async (manager) => {
      const repository = manager.getRepository(RefreshToken);

      // Lock and fetch the old token
      const oldToken = await repository.findOne({
        where: { id: oldTokenId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!oldToken || oldToken.revokedAt) {
        return null;
      }

      // Create replacement token
      const savedToken = await repository.save(repository.create(newToken));

      // Revoke old token and link replacement
      await repository.update(oldToken.id, {
        revokedAt: new Date(),
        replacedByTokenId: savedToken.id,
      });

      return savedToken;
    });
  }
}
