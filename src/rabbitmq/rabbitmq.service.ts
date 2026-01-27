import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

import { EventPayload } from './interfaces/event-payload.interface';
import { AUDIT_ROUTING_KEYS, AuditRoutingKey, PUBLISH_OPTIONS } from './constants/events.contants';

@Injectable()
export class RabbitMQService {
  private readonly logger = new Logger(RabbitMQService.name);
  private readonly exchangeName: string;
  private readonly maxRetries: number;
  private readonly retryDelay: number;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private readonly configService: ConfigService,
  ) {
    this.exchangeName = this.configService.getOrThrow<string>('RABBITMQ_EXCHANGE');
    this.maxRetries = this.configService.get<number>('RABBITMQ_PUBLISH_RETRIES', 3);
    this.retryDelay = this.configService.get<number>('RABBITMQ_RETRY_DELAY', 1000);
  }

  /**
   * Publica evento de un poste creado.
   *
   * @param username - Usuario del sistema
   * @param newData - Datos del nuevo poste
   */
  async publishPoleCreated(username: string, newData: Record<string, unknown>): Promise<void> {
    const event: EventPayload = {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      eventType: 'INSERT',
      user: username,
      entity: 'POSTES',
      data: newData,
    };

    // Publicar evento
    await this.publishEvent(AUDIT_ROUTING_KEYS.POLE_CREATED, event);
  }

  /**
   * Publica evento de un poste actualizado.
   *
   * @param username - Usuario del sistema
   * @param oldData - Datos antiguos del poste
   * @param newData - Datos nuevos del poste
   */
  async publishPoleUpdated(
    username: string,
    oldData: Record<string, unknown>,
    newData: Record<string, unknown>,
  ): Promise<void> {
    const event: EventPayload = {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      eventType: 'UPDATE',
      user: username,
      entity: 'POSTES',
      data: {
        oldData,
        newData,
      },
    };

    // Publicar evento
    await this.publishEvent(AUDIT_ROUTING_KEYS.POLE_UPDATED, event);
  }

  /**
   * Publica evento de una recámara creada.
   *
   * @param username - Usuario del sistema
   * @param newData - Datos de la nueva recamara
   */
  async publishManholeCreated(username: string, newData: Record<string, unknown>): Promise<void> {
    const event: EventPayload = {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      eventType: 'INSERT',
      user: username,
      entity: 'RECAMARAS',
      data: newData,
    };

    // Publicar evento
    await this.publishEvent(AUDIT_ROUTING_KEYS.MANHOLE_CREATED, event);
  }

  /**
   * Publica evento de una recamara actualizada.
   *
   * @param username - Usuario del sistema
   * @param oldData - Datos antiguos de la recámara
   * @param newData - Datos nuevos de la recámara
   */
  async publishManholeUpdated(
    username: string,
    oldData: Record<string, unknown>,
    newData: Record<string, unknown>,
  ): Promise<void> {
    const event: EventPayload = {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      eventType: 'UPDATE',
      user: username,
      entity: 'RECAMARAS',
      data: {
        oldData,
        newData,
      },
    };

    // Publicar evento
    await this.publishEvent(AUDIT_ROUTING_KEYS.MANHOLE_UPDATED, event);
  }

  /** */
  async publishLocationUpdated(
    username: string,
    oldData: Record<string, unknown>,
    newData: Record<string, unknown>,
  ): Promise<void> {
    const event: EventPayload = {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      eventType: 'UPDATE',
      user: username,
      entity: 'UBICACION',
      data: {
        oldData,
        newData,
      },
    };

    // Publicar evento
    await this.publishEvent(AUDIT_ROUTING_KEYS.LOCATION_UPDATED, event);
  }

  /** */
  async publishSupportCreated(
    username: string,
    entityName: string,
    newData: Record<string, unknown>,
  ): Promise<void> {
    const event: EventPayload = {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      eventType: 'INSERT',
      user: username,
      entity: entityName,
      data: {
        newData,
      },
    };

    // Publicar evento
    await this.publishEvent(AUDIT_ROUTING_KEYS.SUPPORT_CREATED, event);
  }

  /**
   * Publica un evento en el exchange especificado con la routing key dada.
   *
   * @param exchange - Exchange definido en la configuración
   * @param routingKey - Routing key que indentifica el evento dentro del exchange.
   * @param event - Evento a publicar.
   */
  private async publishEvent(routingKey: AuditRoutingKey, event: EventPayload): Promise<void> {
    try {
      // Intento inicial sin opciones especiales de publicación
      await this.amqpConnection.publish(this.exchangeName, routingKey, event);
      this.logger.log(
        `Evento publicado en [${this.exchangeName}] con routingKey [${routingKey}]: ${JSON.stringify(event)}`,
      );
    } catch (err) {
      this.logger.error(
        `Error al publicar evento en [${this.exchangeName}] con routingKey [${routingKey}]: ${(err as Error).message}.`,
        'Preparando para publicación con reintentos...',
      );

      // Realizar reintentos con opciones de publicación
      await this.retryPublishEvent(routingKey, event);
    }
  }

  /** */
  private async retryPublishEvent(
    routingKey: AuditRoutingKey,
    event: EventPayload,
    attempt: number = 1,
  ): Promise<void> {
    try {
      await this.amqpConnection.publish(this.exchangeName, routingKey, event, PUBLISH_OPTIONS);

      this.logger.log(
        `Evento publicado con: routingKey: ${routingKey} | EventID: ${event.eventId} (Intento: ${attempt})`,
      );

      // Log detallado solo en desarrollo
      if (this.configService.get<string>('NODE_ENV') === 'development') {
        this.logger.debug(`Payload: ${JSON.stringify(event, null, 2)}`);
      }
    } catch (error: unknown) {
      if (attempt < this.maxRetries) {
        // Reintento
        this.logger.warn(
          `Error al publicar ${routingKey} (intento ${attempt}/${this.maxRetries}):`,
          (error as Error) ? error : String(error),
          `Reintentando en ${this.retryDelay}ms...`,
        );

        // Esperar antes de reintentar
        await new Promise((resolve) => setTimeout(resolve, this.retryDelay));

        // Reintentar recursivamente
        return this.retryPublishEvent(routingKey, event, attempt + 1);
      } else {
        // Falló definitivamente - re-encolar el evento
        this.logger.error(
          `Error CRÍTICO: No se pudo publicar evento ${routingKey} después de ${this.maxRetries} intentos. EventID: ${event.eventId}. Re-encolando...`,
          error instanceof Error ? error.stack : error,
        );

        try {
          // Re-encolar en el mismo exchange y routingKey
          await this.amqpConnection.publish(this.exchangeName, routingKey, event);
          this.logger.log(
            `Evento re-encolado exitosamente en: routingKey: ${routingKey} | EventID: ${event.eventId} `,
          );
        } catch (requeueError) {
          this.logger.error(
            `Error FATAL: No se pudo re-encolar evento ${routingKey} | EventID: ${event.eventId}`,
            requeueError instanceof Error ? requeueError.stack : requeueError,
          );
        }
      }
    }
  }
}
