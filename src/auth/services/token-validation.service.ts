/**
 * TokenValidationService
 *
 * Servicio que encapsula la lógica de validación de tokens JWT contra whitelist.
 * - Depende de una implementación de `TokenStore` (ej: Redis).
 * - Expone métodos de alto nivel usados por los guards y strategies.
 *
 * Responsabilidades:
 *  - Orquestar la validación de tokens contra la whitelist.
 *  - Delegar la implementación de almacenamiento a un TokenStore (ej. RedisTokenStore).
 *  - Proporcionar métodos para obtener información de tokens y eliminarlos.
 */

import { Inject, Injectable, Logger } from '@nestjs/common';

import { TokenStore } from '../interfaces/token-store.interface';
import { TokenData } from '../interfaces/token-data.interface';
import { TOKEN_STORE } from '../constants/token-store.constant';

@Injectable()
export class TokenValidationService {
  private readonly logger = new Logger(TokenValidationService.name);

  constructor(@Inject(TOKEN_STORE) private readonly tokenStore: TokenStore) {}

  /**
   * Verifica si un token (identificado por su JTI) está en la whitelist.
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - true si es válido (existe en whitelist), false en caso contrario.
   */
  async isTokenValid(jti: string): Promise<boolean> {
    const valid = await this.tokenStore.isTokenValid(jti);

    if (!valid) {
      this.logger.debug(`El token con jti=${jti} no está en la whitelist.`);
    }

    return valid;
  }

  /**
   * Obtiene la información completa del token desde la whitelist.
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - Datos del token o null si no existe.
   */
  async getTokenInfo(jti: string): Promise<TokenData | null> {
    return await this.tokenStore.getTokenInfo(jti);
  }
}
