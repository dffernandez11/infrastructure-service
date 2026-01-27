/**
 * Punto de entrada principal del microservicio para la gestión de infrastructura de telecomunicaciones.
 *
 * Responsabilidades:
 *  - Inicializa la aplicación NestJS con AppModule.
 *  - Aplica middlewars globales de seguridad (Helmet).
 *  - Configura CORS basándose en variables de entorno.
 *  - Aplica tuberías globales de validación para los DTOs.
 *  - Expone la documentación Swagger (solo para entornos de desarrollo).
 *  - Arranca el servidor HTTP en el puerto definido.
 */

import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, Logger } from '@nestjs/common';
import helmet from 'helmet';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { sanitizeMiddleware } from './common/middleware/sanitize.middleware';

import { AppModule } from './app.module';

/**
 * Función principal de arranque del servicio para gestión de infraetsructura
 * de telecomunicaciones.
 * Configura la aplicación NestJS con todas las medidas de seguridad necesarias
 * para un entorno de producción.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3032);
  const nodeEnv = configService.get<string>('NODE_ENV');
  const globalPrefix = configService.get<string>('API_PREFIX', 'api/v1');

  // ✅ Seguridad con Helmet
  app.use(
    helmet({
      contentSecurityPolicy:
        nodeEnv === 'production'
          ? {
              useDefaults: true,
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", "'unsafe-inline'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", 'data:', 'https:'],
                connectSrc: ["'self'"],
              },
            }
          : false, // Deshabilitar CSP en desarrollo (Swagger, recargas, etc.)
      referrerPolicy: { policy: 'no-referrer' },
      crossOriginEmbedderPolicy: false, // Evita conflictos con dependencias externas
      frameguard: { action: 'deny' }, // Protege contra clickjacking
      xssFilter: true, // Mitigación XSS (Legacy, algunos navegadores)
      noSniff: true, // Evita ataques de MIME-sniffing
      hsts:
        nodeEnv === 'production'
          ? { maxAge: 31536000, includeSubDomains: true, preload: true }
          : false, //Solo habilitar en producción
    }),
  );

  // ✅ Middleware global de sanitización
  app.use(sanitizeMiddleware);

  // ✅ Validaciones globales para los DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades no definidas en los DTO
      transform: true, // Convierte automáticamente payloads a objetos DTO
      transformOptions: {
        enableImplicitConversion: true, // Convierte tipos automáticamente
      },
      forbidNonWhitelisted: true, // Lanza error si recibe propiedades no permitidas
    }),
  );

  // ✅ Filtro global de excepciones
  app.useGlobalFilters(new AllExceptionsFilter());

  // ✅ CORS con headers necesarios
  app.enableCors({
    origin: (configService.get<string>('ALLOWED_ORIGINS') ?? '').split(','),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  });

  // ✅ Usar prefijo desde configuración
  app.setGlobalPrefix(globalPrefix);

  // ✅ Swagger
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Infrastructure Service')
      .setDescription('API para la gestión de infraestructura de telecomunicaciones')
      .setVersion('1.0.0')
      .addBearerAuth() // Habilita autenticación con token JWT en Swagger
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(`${globalPrefix}/docs`, app, document);

    logger.log(`📑 Swagger habilitado en http://localhost:${port}/${globalPrefix}/docs`);
  }

  // ✅ Levantar servidor
  await app.listen(port);

  logger.log(`🚀 Infrastructure-Service escuchando en http://localhost:${port}/${globalPrefix}`);
  logger.log(`App iniciada en modo: ${nodeEnv}`);
}

// Inicia la aplicación
bootstrap();
