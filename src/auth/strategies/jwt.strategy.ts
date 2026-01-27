/**
 * JwtStrategy
 *
 * Estrategia JWT que valida tokens firmados con RS256 usando JWKS.
 * - Utiliza jwks-rsa para obtener claves públicas automáticamente.
 * - Valida firma y claims básicos (exp, iss, aud) automáticamente.
 * - Valida que el token esté en la whitelist de Redis.
 * - Retorna RequestUser para adjuntar a request.user.
 */

import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { passportJwtSecret } from 'jwks-rsa';

import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { RequestUser } from '../interfaces/request-user.interface';
import { TokenValidationService } from '../services/token-validation.service';

/**
 * Estrategia de autenticación JWT con validación JWKS y whitelist
 *
 * FLUJO:
 * 1. Passport extrae el token del header Authorization o cookies
 * 2. jwks-rsa obtiene la clave pública desde el endpoint JWKS (con caché)
 * 3. Passport verifica la firma del token con la clave pública
 * 4. Passport valida claims estándar (exp, iss, aud) automáticamente
 * 5. Llama a validate() con el payload decodificado
 * 6. validate() consulta la whitelist en Redis
 * 7. Si todo es válido, retorna RequestUser para request.user
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly tokenValidationService: TokenValidationService,
  ) {
    const authServiceUrl = configService.getOrThrow<string>('AUTH_SERVICE_URL');
    const jwksUri = `${authServiceUrl}/.well-known/jwks.json`;

    super({
      // Extraer token del header Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // No ignorar expiración (validar automáticamente)
      ignoreExpiration: false,

      // Obtener clave pública dinámicamente desde JWKS usando jwks-rsa
      secretOrKeyProvider: passportJwtSecret({
        cache: true, // Cachear claves públicas
        cacheMaxAge: 3600000, // 1 hora en milisegundos
        rateLimit: true, // Limitar requests al endpoint JWKS
        jwksRequestsPerMinute: 5, // Máximo 5 requests/minuto
        jwksUri, // URL del endpoint JWKS
      }),

      // Solo aceptar algoritmo RS256
      algorithms: ['RS256'],

      // Validar emisor del token automáticamente
      issuer: configService.getOrThrow<string>('JWT_ISSUER'),

      // Validar audiencia del token automáticamente
      audience: configService.getOrThrow<string>('JWT_AUDIENCE'),
    });

    this.logger.log(`JWT Strategy configurada con JWKS URI: ${jwksUri}`);
  }

  /**
   * Valida el payload del JWT después de verificar firma y claims
   *
   * Este método se llama automáticamente por Passport después de:
   * - Verificar la firma del token con la clave pública
   * - Validar exp, iss, aud automáticamente
   *
   * @param payload - Payload del JWT ya verificado
   * @returns Datos del usuario para adjuntar a request.user
   * @throws UnauthorizedException si el token está revocado
   */
  async validate(payload: JwtPayload): Promise<RequestUser> {
    // CRÍTICO: Validar que el token esté en la whitelist de Redis
    if (!payload.jti) {
      this.logger.warn('Token sin JTI - no se puede validar contra whitelist');
      throw new UnauthorizedException('Token inválido');
    }

    const isValid = await this.tokenValidationService.isTokenValid(payload.jti);

    if (!isValid) {
      this.logger.warn(`Token revocado o expirado usado: ${payload.jti}`);
      throw new UnauthorizedException('Token revocado o expirado');
    }

    // Token válido - retornar datos del usuario
    return {
      sub: payload.sub,
      username: payload.username,
      role: payload.role || '',
      jti: payload.jti,
      exp: payload.exp,
    };
  }
}
