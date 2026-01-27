/**
 * RedisCacheService
 *
 * Servicio wrapper para operaciones de caché con Redis.
 *
 * PROPÓSITO:
 * - Proporcionar una interfaz simplificada para operaciones de caché
 * - Encapsular la lógica de cache-manager
 * - Facilitar testing y mocking
 *
 * USO:
 * Inyectar este servicio en lugar de inyectar Cache directamente:
 * constructor(private readonly cacheService: RedisCacheService) {}
 */

import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { REDIS_CACHE_MANAGER } from './types/redis-cache.types';

@Injectable()
export class RedisCacheService {
  constructor(@Inject(REDIS_CACHE_MANAGER) private readonly cache: Cache) {}

  /**
   * Obtiene un valor de la caché
   *
   * @param key - Clave a buscar
   * @returns Valor almacenado o null si no existe
   */
  async get<T>(key: string): Promise<T | null> {
    return await this.cache.get(key);
  }
}
