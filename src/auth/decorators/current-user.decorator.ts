/**
 * CurrentUser
 *
 * Decorador personalizado que expone el usuario autenticado
 * (RequestUser del JWT validado) en los controladores.
 *
 * Uso en controladores:
 * ```typescript
 * @Get('profile')
 * @UseGuards(JwtAuthGuard)
 * getProfile(@CurrentUser() user: RequestUser) {
 *   return user;
 * }
 *
 * // Obtener solo un campo específico
 * @Get('user-id')
 * @UseGuards(JwtAuthGuard)
 * getUserId(@CurrentUser('userId') userId: string) {
 *   return { userId };
 * }
 * ```
 */

import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

import { RequestUser } from '../interfaces/request-user.interface';

export const CurrentUser = createParamDecorator(
  (
    data: keyof RequestUser | undefined,
    context: ExecutionContext,
  ): RequestUser | RequestUser[keyof RequestUser] => {
    const request = context.switchToHttp().getRequest<Request>();

    if (!request.user) {
      throw new UnauthorizedException('No se encontró información del usuario en la solicitud');
    }

    const user = request.user as RequestUser;

    // Si se especifica un campo, retornar solo ese campo
    return data ? user[data] : user;
  },
);
