/**
 * Estructura del Evento
 */
export interface EventPayload {
  /** Identificador único del evento (UUID) */
  eventId: string;

  /** Fecha y hora de emisión del evento (formato ISO 8601) */
  timestamp: string;

  /** Nombre del usuario que realizó la acción */
  user: string;

  /** Nombre de la entidad afectada por la operación */
  entity: string;

  /**
   * Tipo de evento relacionado con la entidad.
   * - 'INSERT': creación de un nuevo registro.
   * - 'UPDATE': modificación de un registro existente.
   * - 'DELETE': eliminación lógica/física de un registro.
   * - 'CUSTOM': eventos específicos definidos por el sistema.
   */
  eventType: 'INSERT' | 'UPDATE' | 'DELETE' | 'CUSTOM';

  /**
   * Datos de la entidad afectados por la operación.
   * Puede contener tanto valores nuevos como valores previos,
   * según lo definido en los servicios de dominio.
   */
  data: Record<string, unknown>;
}
