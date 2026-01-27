/**
 * TokenStore
 *
 * Interfaz que define un contrato para almacenamiento y validación
 * de tokens JWT válidos (whitelist).
 *
 * En este sistema, solo los tokens almacenados en Redis son considerados válidos.
 * Permite implementar diferentes backends: Redis, base de datos, etc.
 */

import { TokenData } from './token-data.interface';

export interface TokenStore {
  /**
   * Verifica si un token está en la whitelist (es válido).
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - true si el token existe en la whitelist, false en caso contrario.
   */
  isTokenValid(jti: string): Promise<boolean>;

  /**
   * Obtiene la información completa del token desde la whitelist.
   *
   * @param jti - Identificador único del token (JWT ID).
   * @returns - Datos del token o null si no existe en la whitelist.
   */
  getTokenInfo(jti: string): Promise<TokenData | null>;
}
