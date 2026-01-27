/**
 * extractJwtFromRequest
 *
 * Extrae el JWT de la request desde dos fuentes posibles:
 * 1. Header "Authorization: Bearer <token>"
 * 2. Cookie "access_token"
 *
 * Flujo:
 * 1. Revisa el header "Authorization: Bearer <token>".
 * 2. Si no está en el header, revisa las cookies.
 * 3. Retorna el token o null si no se encuentra.
 */

import { Request } from 'express';

/**
 * Extrae el token JWT del encabezado (Authorization) o de las cookies.
 *
 * Formatos esperados:
 * - Authorization: Bearer <token>
 * - Cookie: access_token=<token>
 *
 * @param req - Objeto Request de Express
 * @returns Token JWT o null si no se encuentra
 */
export function extractJwtFromRequest(req: Request): string | null {
  // 1. Intentar extraer del header Authorization
  if (req.headers?.authorization) {
    const [scheme, token] = req.headers.authorization.split(' ');

    if (scheme === 'Bearer' && token) {
      return token;
    }
  }

  // 2. Intentar extraer de las cookies
  const cookies = req.cookies as Record<string, unknown> | undefined;
  if (cookies?.access_token && typeof cookies.access_token === 'string') {
    return cookies.access_token;
  }

  return null;
}
