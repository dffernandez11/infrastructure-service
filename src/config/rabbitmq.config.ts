/**
 * Configuración de RabbitMQ para Infrastructure-Service
 *
 * RESPONSABILIDADES:
 * - Declarar exchange principal
 * - Declarar queues donde publicará eventos
 * - Declarar bindings (routing keys -> queues)
 * - Publicar eventos
 * - Reintentar publicación si falla
 */

import { RabbitMQConfig } from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';

export const rabbitMQConfig = (configService: ConfigService): RabbitMQConfig => ({
  uri: configService.getOrThrow<string>('RABBITMQ_URI'), // URI de conexión a RabbitMQ

  /* Configuración del exchange principal */
  exchanges: [
    {
      name: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      type: 'topic', // Permite routing basado en patterns
      createExchangeIfNotExists: true,
      options: {
        durable: true, // Sobrevive a reinicios de RabbitMQ
        autoDelete: false, // No se elimina cuando hay bindings
        arguments: {
          /* Timepo en el que se descartan mensajes */
          'x-message-ttl': 86400000, // 1 día (en ms)
        },
      },
    },
  ],

  /* Configuración de la queues (colas) */
  queues: [
    {
      name: 'audit.pole.created',
      exchange: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      routingKey: 'audit.pole.created',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    {
      name: 'audit.pole.updated',
      exchange: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      routingKey: 'audit.pole.updated',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    {
      name: 'audit.manhole.created',
      exchange: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      routingKey: 'audit.manhole.created',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    {
      name: 'audit.manhole.updated',
      exchange: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      routingKey: 'audit.manhole.updated',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    {
      name: 'audit.location.updated',
      exchange: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      routingKey: 'audit.location.updated',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    {
      name: 'audit.support.created',
      exchange: configService.getOrThrow<string>('RABBITMQ_EXCHANGE'),
      routingKey: 'audit.support.created',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
  ],

  /* Opciones de inicialización de conexión */
  connectionInitOptions: {
    wait: true, // Espera conexión antes de publicar
    timeout: 10000, // 10 segundos de timeout
    reject: true, // Rechazar si no se puede conectar
  },
  prefetchCount: 10,

  /* Opciones de gestión de conexión */
  connectionManagerOptions: {
    reconnectTimeInSeconds: 15,
    heartbeatIntervalInSeconds: 30,
  },
});
