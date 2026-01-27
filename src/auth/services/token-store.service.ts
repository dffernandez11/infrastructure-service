/**
 * RedisTokenStore
 *
 * Implementación de TokenStore usando Redis como backend (Whitelist).
 *
 * En este sistema de whitelist, solo los tokens almacenados en Redis son válidos.
 * Los tokens son almacenados por el servicio user-auth-service al momento de generarlos.
 * Este servicio solo consulta y valida la existencia de tokens en la whitelist.
 *
 * Utiliza @nestjs/cache-manager para acceder a una conexión singleton de Redis,
 * evitando reconexiones constantes.
 */

import { Injectable, Logger } from '@nestjs/common';

import { RedisCacheService } from '../../redis/redis-cache.service';

import { TokenStore } from '../interfaces/token-store.interface';
import { TokenData } from '../interfaces/token-data.interface';

@Injectable()
export class TokenStoreService implements TokenStore {
  private readonly logger = new Logger(TokenStoreService.name);
  private readonly ACCESS_TOKEN_PREFIX = 'token:access:';

  constructor(private readonly cache: RedisCacheService) {}

  /**
   * Verifica si un token está en la whitelist de Redis.
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - true si existe en la whitelist, false en caso contrario.
   */
  async isTokenValid(jti: string): Promise<boolean> {
    const key = this.getAccessTokenKey(jti);

    try {
      this.logger.debug(`Buscando en Redis con clave: ${key}`);
      const value = await this.cache.get(key);
      const found = value !== undefined && value !== null;
      this.logger.debug(`Resultado: ${found ? 'ENCONTRADO' : 'NO ENCONTRADO'}`);
      return found;
    } catch (error) {
      this.logger.error(`Error verificando token en whitelist: ${jti}`, error);
      // CRÍTICO: En caso de error de Redis, rechazar por seguridad
      return false;
    }
  }

  /**
   * Obtiene la información completa del token desde Redis.
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - Datos del token o null si no existe.
   */
  async getTokenInfo(jti: string): Promise<TokenData | null> {
    const key = this.getAccessTokenKey(jti);

    try {
      const data = await this.cache.get<string>(key);

      if (!data) {
        return null;
      }

      return JSON.parse(data) as TokenData;
    } catch (error) {
      this.logger.error(`Error obteniendo información del token: ${jti}`, error);
      return null;
    }
  }

  /**
   * Genera la clave de Redis para un accessToken.
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - Clave completa con prefijo.
   */
  private getAccessTokenKey(jti: string): string {
    return `${this.ACCESS_TOKEN_PREFIX}${jti}`;
  }
}
