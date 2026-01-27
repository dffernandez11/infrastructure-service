/**
 * Contantes para eventos de RabbitMQ
 *
 * PROPÓSITO:
 * Centralizar routingKey para evitar types y facilitar mantenimiento.
 *
 * CONVENCIÓN DE NAMING:
 * {dominio}.{entidad}.{acción}
 */

/**
 * RoutingKeys para eventos de auditoría
 *
 * IMPORTANTE:
 * Estos routingKey deben coincidir con los que Auditing-Service
 * usa para bindear sus queues al exchange.
 *
 * COORDINACIÓN ENTRE SERVICIOS:
 * Si cambia un routingKey aquí, también debe cambiarse en Auditing-Service.
 */
export const AUDIT_ROUTING_KEYS = {
  /**
   * Evento: Poste creado
   *
   * Trigger: Cuando se crea un nuevo poste
   * Consumer: Auditing-Service
   * Action: Enviar datos del nuevo poste
   */
  POLE_CREATED: 'audit.pole.created',

  /**
   * Evento: Poste actualizado
   *
   * Trigger: Cuando se actualiza la información de un poste
   * Consumer: Auditing-Service
   * Action: Enviar datos antiguos y datos nuevos del poste
   */
  POLE_UPDATED: 'audit.pole.updated',

  /**
   * Evento: Recámara creada
   *
   * Trigger: Cuando se crea una nueva recámara
   * Consumer: Auditing-Service
   * Action: Enviar datos de la nueva recámara
   */
  MANHOLE_CREATED: 'audit.manhole.created',

  /**
   * Evento: Recámara actualizada
   *
   * Trigger: Cuando se actualiza la información de una recámara
   * Consumer: Auditing-Service
   * Action: Enviar datos antiguos y datos nuevos de la recámara
   */
  MANHOLE_UPDATED: 'audit.manhole.updated',

  /**
   * Evento: Ubicación actualizada
   *
   * Trigger: Cuando se actualiza la información de una ubicación
   * Consumer: Auditing-Service
   * Action: Enviar datos antiguos y datos nuevos de la ubicación
   */
  LOCATION_UPDATED: 'audit.location.updated',

  /**
   * Evento: Apoyo creado
   *
   * Trigger: Cuando se crea un nuevo apoyo y se asigna a un poste/recámara
   * Consumer: Auditing-Service
   * Action: Enviar datos nuevos del apoyo con sus relaciones
   */
  SUPPORT_CREATED: 'audit.support.created',
} as const;

/**
 * Opciones de publicación
 */
export const PUBLISH_OPTIONS = {
  persistent: true,
  mandatory: true,
} as const;

/**
 * Tipo helper para routingKey
 * Garantiza type-safety al usar routingKey
 */
export type AuditRoutingKey = (typeof AUDIT_ROUTING_KEYS)[keyof typeof AUDIT_ROUTING_KEYS];
