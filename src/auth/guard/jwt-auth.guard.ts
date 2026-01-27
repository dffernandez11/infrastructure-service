/**
 * JwtAuthGuard
 *
 * Guard basado en la estrategia "jwt".
 * - Intercepta la request.
 * - Valida el token mediante JwtStrategy.
 * - Adjunta el usuario (RequestUser) en req.user.
 *
 * Se debe usar en rutas protegidas, por ejemplo:
 * ```typescript
 * @UseGuards(JwtAuthGuard)
 * @Get('profile')
 * getProfile(@CurrentUser() user: RequestUser) {
 *   return user;
 * }
 * ```
 */

import { ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

import { RequestUser } from '../interfaces/request-user.interface';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  /**
   * Procesa la solicitud después de que la estrategia JWT valide el token.
   * Se ajusta a la firma genérica esperada por IAuthGuard.
   *
   * @param err Error en la validación de token, si existe.
   * @param user Usuario decodificado por Passport (RequestUser).
   * @param _info Información adicional de la estrategia.
   * @param _context Contexto de ejecución actual (NestJS).
   * @returns El usuario validado (RequestUser).
   */
  handleRequest<TUser = any>(
    err: any,
    user: RequestUser | false,
    _info?: any,
    _context?: ExecutionContext,
  ): TUser {
    if (err instanceof Error) {
      this.logger.warn(`Error validando JWT: ${err.message || err}`);
      throw new UnauthorizedException('Token inválido o expirado');
    }

    if (!user) {
      this.logger.debug('JWT no presente o inválido');
      throw new UnauthorizedException('Acceso no autorizado');
    }

    if (_info) {
      this.logger.debug(`JWT info: ${JSON.stringify(_info)}`);
    }

    // Adjuntar usuario al request → requerido por @CurrentUser
    if (_context) {
      const req = _context.switchToHttp().getRequest<Request>();
      req.user = user;
    }

    return user as TUser;
  }
}
