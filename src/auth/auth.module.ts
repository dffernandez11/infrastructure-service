/**
 * AuthModule
 *
 * Responsabilidades:
 *  - Configura Passport y JwtModule en modo de verificación.
 *  - Expone la estrategia JwtStrategy para proteger endpoints.
 *  - Utiliza jwks-rsa para obtener claves públicas desde user-auth-service.
 *
 * Notas:
 *  - Este módulo NO genera tokens.
 *  - Solo valida tokens firmados por `user-auth-service`.
 *  - Valida tokens contra whitelist en Redis.
 */

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { JwtStrategy } from './strategies/jwt.strategy';

import { TokenStoreService } from './services/token-store.service';
import { TokenValidationService } from './services/token-validation.service';

import { TOKEN_STORE } from './constants/token-store.constant';

@Module({
  imports: [
    PassportModule,
    // JwtModule se registra "vacío" porque la clave pública se obtiene dinámicamente.
    JwtModule.register({}),
  ],
  providers: [
    JwtStrategy,
    TokenValidationService,
    TokenStoreService,
    {
      provide: TOKEN_STORE,
      useExisting: TokenStoreService,
    },
  ],
  exports: [JwtModule, JwtStrategy, TokenValidationService],
})
export class AuthModule {}
