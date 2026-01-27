/**
 * RedisCacheModule
 *
 * Este módulo configura Redis como caché distribuida para toda la aplicación.
 * Al usar @Global(), no es necesario importarlo en cada módulo que lo use.
 *
 * Módulo Global de Redis que proporciona acceso singleton a Redis para:
 * - Validación de whitelist de tokens JWT
 * - Caché de datos de aplicación
 * - Gestión de sesiones
 *
 * USO:
 * 1. Inyectar Cache directamente:
 *    @Inject(REDIS_CACHE_MANAGER) private cache: Cache
 *
 * 2. Inyectar RedisCacheService (recomendado):
 *    constructor(private readonly cacheService: RedisCacheService) {}
 */

import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { RedisCacheProvider } from './provider/redis-cache.provider';
import { RedisCacheService } from './redis-cache.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [RedisCacheProvider, RedisCacheService],
  exports: [RedisCacheService],
})
export class RedisModule {}
