/**
 * JwtWhitelistGuard
 *
 * Guard que valida si un token JWT está en la whitelist de Redis.
 * - Requiere que JwtAuthGuard ya haya validado el token y cargado el payload en req.user.
 * - Consulta en Redis si el `jti` del token existe en la whitelist.
 *
 * NOTA: Este guard es opcional si ya se valida en JwtStrategy.
 * Se puede usar para validaciones adicionales o endpoints específicos.
 *
 * Ejemplo de uso combinado:
 * ```typescript
 * @UseGuards(JwtAuthGuard, JwtWhitelistGuard)
 * @Get('secure-data')
 * getData(@CurrentUser() user: JwtPayload) {
 *   return { message: 'Acceso permitido', user };
 * }
 * ```
 */

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { TokenValidationService } from '../services/token-validation.service';

@Injectable()
export class JwtWhitelistGuard implements CanActivate {
  private readonly logger = new Logger(JwtWhitelistGuard.name);

  constructor(private readonly tokenValidationService: TokenValidationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const user = req.user as JwtPayload | undefined;

    if (!user) {
      this.logger.debug('Solicitud sin usuario autenticado');
      throw new UnauthorizedException('Token inválido');
    }

    if (!user.jti) {
      this.logger.debug('El payload no contiene un "jti" válido');
      throw new UnauthorizedException('Token inválido');
    }

    // Validar que el token esté en la whitelist de Redis
    const isValid = await this.tokenValidationService.isTokenValid(user.jti);

    if (!isValid) {
      this.logger.warn(`Token no encontrado en whitelist: (jti=${user.jti})`);
      throw new UnauthorizedException('Token no válido o expirado');
    }

    return true;
  }
}
