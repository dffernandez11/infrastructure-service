/**
 * JwtPayload
 *
 * Estructura del payload esperando en los tokens JWT emitidos por `user-auth-service`.
 *
 * Incluye:
 *  - Claims estándar según RFC 7519.
 *  - Claims personalizados de autorización estática (rol, permisos)
 *
 * Nota:
 *  - NO incluye campos dinámicos
 *  - Para verificación se utiliza `jti` junto con Redis whitelist.
 */
export interface JwtPayload {
  /** Identificador único del usuario (UUID, ObjectId, etc.) */
  sub: string;

  /** Identificador único del token, usado para verificación */
  jti: string;

  /** Fecha/hora de emisión (epoch) */
  iat: number;

  /** Fecha/hora de expiración (epoch) */
  exp: number;

  /** Emisor del token */
  iss: string;

  /** Destinatario del token */
  aud: string;

  // --- Claims personalizados ---
  /** Nombre de usuario */
  username: string;

  /** Rol principla del usuario (opcional) */
  role?: string;

  /** Lista de permisos (opcional) */
  permissions?: string[];
}
