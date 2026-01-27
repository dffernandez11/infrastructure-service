/**
 * TokenData
 *
 * Estructura de datos del token almacenado en Redis (Whitelist).
 * Representa la información del usuario asociada a un token JWT válido.
 */

export interface TokenData {
  /**
   * ID del usuario.
   */
  userId: string;

  /**
   * Nombre de usuario.
   */
  username: string;

  /**
   * Rol del usuario.
   */
  role: string;

  /**
   * Timestamp de expiración (epoch en segundos).
   */
  exp: number;
}
