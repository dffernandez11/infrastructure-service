/**
 * RequestUser
 *
 * Estructura del usuario adjuntado al request después de autenticación.
 * Este objeto es el resultado de la validación JWT y se adjunta a request.user.
 *
 * Nota de seguridad:
 *  - No incluye email para evitar exposición innecesaria de datos sensibles.
 *  - Solo contiene información esencial para autorización y auditoría.
 */
export interface RequestUser {
  /**
   * ID único del usuario.
   */
  sub: string;

  /**
   * Nombre de usuario.
   */
  username: string;

  /**
   * Rol del usuario.
   */
  role: string;

  /**
   * ID único del token.
   */
  jti: string;

  /**
   * Timestamp de expiración del token (epoch en segundos).
   */
  exp: number;
}
