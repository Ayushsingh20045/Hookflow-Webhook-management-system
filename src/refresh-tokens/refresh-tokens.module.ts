import { Module } from '@nestjs/common';
import { RefreshTokensService } from './refresh-tokens.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';

@Module({
  imports:[
    TypeOrmModule.forFeature([RefreshToken])
  ],

  providers: [RefreshTokensService],
  exports:[RefreshTokensService]
})
export class RefreshTokensModule {}
