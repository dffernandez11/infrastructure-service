# Infrastructure Service - EMTEL S.A. E.S.P.

**Servicio de Gestión de Infraestructura de Telecomunicaciones**

Versión: 1.0.0  
Autor: Ing. Diego Felipe Fernández  
Puerto por defecto: 3032

---

## 📋 Tabla de Contenidos

1. [Descripción General](#-descripción-general)
2. [Arquitectura del Servicio](#-arquitectura-del-servicio)
3. [Tecnologías y Dependencias](#-tecnologías-y-dependencias)
4. [Estructura del Proyecto](#-estructura-del-proyecto)
5. [Módulos del Sistema](#-módulos-del-sistema)
6. [Modelo de Datos](#-modelo-de-datos)
7. [Autenticación y Autorización](#-autenticación-y-autorización)
8. [Integración con Servicios Externos](#-integración-con-servicios-externos)
9. [Flujos de Operación](#-flujos-de-operación)
10. [API Endpoints](#-api-endpoints)
11. [Configuración y Despliegue](#-configuración-y-despliegue)
12. [Desarrollo Local](#-desarrollo-local)

---

## 🎯 Descripción General

El **Infrastructure Service** es un microservicio especializado desarrollado con NestJS que gestiona la infraestructura de telecomunicaciones para EMTEL S.A. E.S.P. Este servicio proporciona funcionalidades completas para el registro, actualización, consulta y administración de elementos de infraestructura física de telecomunicaciones.

### Funcionalidades Principales

- 📍 **Gestión de Ubicaciones**: Sistema de geolocalización basado en coordenadas UTM
- 🗼 **Gestión de Postes**: CRUD completo con soporte para imágenes
- 🔲 **Gestión de Recámaras**: Administración de recámaras subterráneas con fotografías
- 👥 **Gestión de Operadores**: Registro de operadores de telecomunicaciones
- 🔗 **Gestión de Apoyos**: Relación entre operadores y elementos de infraestructura
- 🔒 **Autenticación JWT**: Validación de tokens mediante JWKS
- 📝 **Auditoría de Eventos**: Publicación de eventos a RabbitMQ
- 💾 **Caché Redis**: Validación de tokens contra whitelist
- 📸 **Almacenamiento de Imágenes**: Gestión de fotografías de infraestructura
- 🔍 **Búsqueda Híbrida**: Consulta por UUID o Número Serial en endpoints clave

---

## 🏗️ Arquitectura del Servicio

### Diagrama de Arquitectura General

```mermaid
graph TB
    subgraph "Cliente"
        UI[UI/Frontend]
    end

    subgraph "Infrastructure Service"
        API[API Gateway<br/>NestJS]

        subgraph "Seguridad"
            AUTH[Auth Module]
            JWT[JWT Strategy]
            GUARD[Guards]
        end

        subgraph "Dominios"
            POLE[Pole Module]
            MANHOLE[Manhole Module]
            LOCATION[Location Module]
            OPERATOR[Operator Module]
            PSUPPORT[Pole Support Module]
            MSUPPORT[Manhole Support Module]
        end

        subgraph "Infraestructura"
            REDIS_MOD[Redis Module]
            RABBITMQ_MOD[RabbitMQ Module]
            CONFIG[Config Module]
        end
    end

    subgraph "Servicios Externos"
        AUTH_SVC[User-Auth Service<br/>JWKS Endpoint]
        REDIS[(Redis Cache<br/>Whitelist)]
        RABBIT[RabbitMQ<br/>Audit Exchange]
        DB[(PostgreSQL<br/>Database)]
    end

    UI -->|HTTP + JWT| API
    API --> AUTH
    AUTH --> JWT
    JWT --> GUARD
    GUARD --> REDIS_MOD

    API --> POLE
    API --> MANHOLE
    API --> LOCATION
    API --> OPERATOR

    POLE --> PSUPPORT
    MANHOLE --> MSUPPORT

    POLE --> DB
    MANHOLE --> DB
    LOCATION --> DB
    OPERATOR --> DB
    PSUPPORT --> DB
    MSUPPORT --> DB

    REDIS_MOD -.->|Token Validation| REDIS
    AUTH --> AUTH_SVC
    RABBITMQ_MOD -->|Publish Events| RABBIT

    POLE --> RABBITMQ_MOD
    MANHOLE --> RABBITMQ_MOD
    LOCATION --> RABBITMQ_MOD
```

### Principios Arquitectónicos

1. **Arquitectura en Capas**: Separación clara entre controladores, servicios y repositorios
2. **Inyección de Dependencias**: Utilización del sistema DI de NestJS
3. **Modularización**: Cada dominio encapsulado en su propio módulo
4. **Validación de Datos**: DTOs con class-validator en todas las entradas
5. **Seguridad por Diseño**: Guards globales y middlewares de sanitización
6. **Event-Driven**: Publicación de eventos de auditoría a RabbitMQ

---

## 🛠️ Tecnologías y Dependencias

### Stack Principal

| Tecnología     | Versión | Propósito                     |
| -------------- | ------- | ----------------------------- |
| **NestJS**     | 11.x    | Framework principal           |
| **TypeScript** | 5.7.x   | Lenguaje de programación      |
| **TypeORM**    | 0.3.24  | ORM para PostgreSQL           |
| **PostgreSQL** | -       | Base de datos relacional      |
| **Redis**      | 4.6.7   | Caché y whitelist de tokens   |
| **RabbitMQ**   | -       | Message broker para auditoría |
| **Passport**   | 0.7.0   | Autenticación                 |
| **JWT**        | 11.x    | Validación de tokens          |

### Dependencias Clave

```json
{
  "@nestjs/config": "Gestión de configuración y variables de entorno",
  "@nestjs/swagger": "Documentación automática de API",
  "@nestjs/throttler": "Rate limiting",
  "helmet": "Seguridad HTTP",
  "class-validator": "Validación de DTOs",
  "class-transformer": "Transformación de objetos",
  "jwks-rsa": "Obtención de claves públicas JWKS",
  "cache-manager": "Abstracción de caché",
  "@keyv/redis": "Store de Redis para cache-manager",
  "@golevelup/nestjs-rabbitmq": "Cliente de RabbitMQ"
}
```

---

## 📁 Estructura del Proyecto

```
infrastructure-service/
├── src/
│   ├── main.ts                          # Punto de entrada de la aplicación
│   ├── app.module.ts                    # Módulo raíz
│   │
│   ├── auth/                            # Módulo de autenticación
│   │   ├── auth.module.ts
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts          # Estrategia JWT con JWKS
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts        # Guard de autenticación JWT
│   │   │   └── jwt-whitelist.guard.ts   # Guard de validación whitelist
│   │   ├── services/
│   │   │   ├── token-store.service.ts   # Servicio de almacenamiento de tokens
│   │   │   └── token-validation.service.ts # Validación contra Redis
│   │   ├── decorators/
│   │   │   └── current-user.decorator.ts # Decorator para obtener usuario
│   │   ├── interfaces/
│   │   │   ├── jwt-payload.interface.ts
│   │   │   ├── request-user.interface.ts
│   │   │   └── token-store.interface.ts
│   │   └── utils/
│   │       └── jwt-extractor.util.ts    # Extracción de token
│   │
│   ├── infrastructure/                  # Módulo principal de infraestructura
│   │   ├── infrastructure.module.ts
│   │   └── domains/                     # Dominios de negocio
│   │       │
│   │       ├── pole/                    # Gestión de postes
│   │       │   ├── pole.module.ts
│   │       │   ├── pole.controller.ts
│   │       │   ├── pole.service.ts
│   │       │   ├── entities/
│   │       │   │   └── pole.entity.ts
│   │       │   └── dto/
│   │       │       ├── create-pole.dto.ts
│   │       │       └── update-pole.dto.ts
│   │       │
│   │       ├── manhole/                 # Gestión de recámaras
│   │       │   ├── manhole.module.ts
│   │       │   ├── manhole.controller.ts
│   │       │   ├── manhole.service.ts
│   │       │   ├── entities/
│   │       │   │   └── manhole.entity.ts
│   │       │   └── dto/
│   │       │       ├── create-manhole.dto.ts
│   │       │       └── update-manhole.dto.ts
│   │       │
│   │       ├── location/                # Gestión de ubicaciones
│   │       │   ├── location.module.ts
│   │       │   ├── location.controller.ts
│   │       │   ├── location.service.ts
│   │       │   ├── entities/
│   │       │   │   └── location.entity.ts
│   │       │   └── dto/
│   │       │       ├── create-location.dto.ts
│   │       │       └── update-location.dto.ts
│   │       │
│   │       ├── operator/                # Gestión de operadores
│   │       │   ├── operator.module.ts
│   │       │   ├── operator.controller.ts
│   │       │   ├── operator.service.ts
│   │       │   ├── entities/
│   │       │   │   └── operator.entity.ts
│   │       │   └── dto/
│   │       │       └── create-operator.dto.ts
│   │       │
│   │       ├── pole-support/            # Apoyos en postes
│   │       │   ├── pole-support.module.ts
│   │       │   ├── pole-support.controller.ts
│   │       │   ├── pole-support.service.ts
│   │       │   ├── entities/
│   │       │   │   └── pole-support.entity.ts
│   │       │   └── dto/
│   │       │       └── create-pole-support.dto.ts
│   │       │
│   │       └── manhole-support/         # Apoyos en recámaras
│   │           ├── manhole-support.module.ts
│   │           ├── manhole-support.controller.ts
│   │           ├── manhole-support.service.ts
│   │           ├── entities/
│   │           │   └── manhole-support.entity.ts
│   │           └── dto/
│   │               └── create-manhole-support.dto.ts
│   │
│   ├── redis/                           # Módulo de Redis
│   │   ├── redis-cache.module.ts
│   │   ├── redis-cache.service.ts
│   │   ├── provider/
│   │   │   └── redis-cache.provider.ts
│   │   └── types/
│   │       └── redis-cache.types.ts
│   │
│   ├── rabbitmq/                        # Módulo de RabbitMQ
│   │   ├── rabbitmq.module.ts
│   │   ├── rabbitmq.service.ts
│   │   ├── constants/
│   │   │   └── events.constants.ts
│   │   └── interfaces/
│   │       └── event-payload.interface.ts
│   │
│   ├── config/                          # Configuraciones
│   │   ├── validation.ts                # Esquema de validación Joi
│   │   ├── typeorm.config.ts            # Configuración TypeORM
│   │   ├── rabbitmq.config.ts           # Configuración RabbitMQ
│   │   └── throttler.config.ts          # Configuración rate limiting
│   │
│   └── common/                          # Utilidades comunes
│       ├── filters/
│       │   └── all-exceptions.filter.ts
│       └── middleware/
│           └── sanitize.middleware.ts
│
├── uploads/                             # Almacenamiento de imágenes
├── .env                                 # Variables de entorno
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

---

## 🧩 Módulos del Sistema

### 1. **Módulo de Autenticación (Auth Module)**

#### Responsabilidades

- Validación de tokens JWT mediante JWKS
- Verificación de tokens contra whitelist en Redis
- Extracción y validación del payload JWT
- Manejo de guards de autenticación y autorización

#### Componentes Principales

**JWT Strategy**

- Obtiene claves públicas desde `user-auth-service` usando `jwks-rsa`
- Valida la firma del token JWT
- Extrae el payload y lo inyecta en el request

**Guards**

- `JwtAuthGuard`: Valida que el token JWT sea válido
- `JwtWhitelistGuard`: Verifica que el token exista en la whitelist de Redis

**Servicios**

- `TokenValidationService`: Valida tokens contra Redis
- `TokenStoreService`: Interfaz para acceder a tokens almacenados

#### Flujo de Autenticación

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant JwtAuthGuard
    participant JwtStrategy
    participant JWKS
    participant WhitelistGuard
    participant Redis

    Client->>API: Request + JWT Token
    API->>JwtAuthGuard: Validate Token
    JwtAuthGuard->>JwtStrategy: Verify Signature
    JwtStrategy->>JWKS: Get Public Key
    JWKS-->>JwtStrategy: Public Key
    JwtStrategy->>JwtStrategy: Verify & Decode
    JwtStrategy-->>JwtAuthGuard: Payload
    JwtAuthGuard->>WhitelistGuard: Check Whitelist
    WhitelistGuard->>Redis: GET whitelist:token:{tokenId}
    Redis-->>WhitelistGuard: Token Data
    WhitelistGuard-->>API: Authorized
    API->>Client: Response
```

---

### 2. **Módulo de Postes (Pole Module)**

#### Responsabilidades

- CRUD completo de postes de telecomunicaciones
- Gestión de imágenes (carga, consulta, eliminación)
- Publicación de eventos de auditoría
- Validación de datos de entrada

#### Entidad: Pole

```typescript
@Entity({ name: 'postes' })
export class Pole {
  @PrimaryGeneratedColumn('uuid', { name: 'poste_id' })
  id: string;

  @Column({ name: 'numero_serial', unique: true })
  serialNumber: string;

  @Column({ name: 'altura', type: 'decimal' })
  height: number;

  @Column({ name: 'carga', type: 'decimal' })
  load: number;

  @Column({ name: 'propiedad' })
  ownership: string;

  @Column({ name: 'material' })
  material: string;

  @Column({ name: 'estado' })
  state: string;

  @Column({ name: 'ruta_fotos', type: 'varchar', nullable: true })
  photoPath: string | null;

  @ManyToOne(() => Location, (location) => location.poles, { onDelete: 'CASCADE' })
  location: Location;

  @OneToMany(() => PoleSupport, (support) => support.pole)
  supports: PoleSupport[];
}
```

#### Endpoints Principales

| Método | Ruta                                | Descripción                   |
| ------ | ----------------------------------- | ----------------------------- |
| POST   | `/api/v1/pole`                      | Crear nuevo poste             |
| GET    | `/api/v1/pole`                      | Listar todos los postes       |
| GET    | `/api/v1/pole/:id`                  | Obtener poste por ID o Serial |
| PATCH  | `/api/v1/pole/:id`                  | Actualizar poste              |
| POST   | `/api/v1/pole/:id/photos`           | Cargar fotos (ID o Serial)    |
| GET    | `/api/v1/pole/:id/photos`           | Listar fotos (ID o Serial)    |
| GET    | `/api/v1/pole/:id/photos/:filename` | Obtener foto (ID o Serial)    |
| DELETE | `/api/v1/pole/:id/photos/:filename` | Eliminar foto (ID o Serial)   |

#### Funcionalidades Especiales

**Gestión de Imágenes**

- Límite: 2 imágenes por poste
- Tamaño máximo: 5MB por archivo
- Formatos permitidos: JPG, JPEG, PNG, GIF
- Almacenamiento: Sistema de archivos local en `uploads/poles/{poleId}/`
- Servicio: Streaming de archivos para visualización

---

### 3. **Módulo de Recámaras (Manhole Module)**

#### Responsabilidades

- CRUD completo de recámaras subterráneas
- Gestión de fotografías de recámaras
- Validación de dimensiones (rectangular o circular)
- Publicación de eventos de auditoría

#### Entidad: Manhole

```typescript
@Entity({ name: 'recamaras' })
export class Manhole {
  @PrimaryGeneratedColumn('uuid', { name: 'recamara_id' })
  id: string;

  @Column({ name: 'numero_serial', unique: true })
  serialNumber: string;

  @Column({ name: 'largo', type: 'decimal', nullable: true })
  length: number;

  @Column({ name: 'ancho', type: 'decimal', nullable: true })
  width: number;

  @Column({ name: 'diametro', type: 'decimal', nullable: true })
  diameter: number;

  @Column({ name: 'propiedad' })
  ownership: string;

  @Column({ name: 'zona' })
  manholeZone: string;

  @Column({ name: 'material' })
  material: string;

  @Column({ name: 'estado' })
  state: string;

  @Column({ name: 'ruta_fotos', type: 'varchar', nullable: true })
  photoPath: string | null;

  @ManyToOne(() => Location, (location) => location.manholes, { onDelete: 'CASCADE' })
  location: Location;

  @OneToMany(() => ManholeSupport, (support) => support.manhole)
  supports: ManholeSupport[];
}
```

#### Endpoints Principales

| Método | Ruta                                   | Descripción                      |
| ------ | -------------------------------------- | -------------------------------- |
| POST   | `/api/v1/manhole`                      | Crear nueva recámara             |
| GET    | `/api/v1/manhole`                      | Listar todas las recámaras       |
| GET    | `/api/v1/manhole/:id`                  | Obtener recámara por ID o Serial |
| PATCH  | `/api/v1/manhole/:id`                  | Actualizar recámara              |
| POST   | `/api/v1/manhole/:id/photos`           | Cargar fotos (ID o Serial)       |
| GET    | `/api/v1/manhole/:id/photos`           | Listar fotos (ID o Serial)       |
| GET    | `/api/v1/manhole/:id/photos/:filename` | Obtener foto (ID o Serial)       |
| DELETE | `/api/v1/manhole/:id/photos/:filename` | Eliminar foto (ID o Serial)      |

---

### 4. **Módulo de Ubicaciones (Location Module)**

#### Responsabilidades

- Gestión de coordenadas UTM
- Validación de unicidad de ubicaciones
- Relación con postes y recámaras
- Actualización con auditoría

#### Entidad: Location

```typescript
@Entity({ name: 'ubicacion' })
@Unique(['easting', 'northing', 'utmZone']) // Restricción compuesta
export class Location {
  @PrimaryGeneratedColumn('uuid', { name: 'ubicacion_id' })
  id: string;

  @Column({ name: 'direccion' })
  address: string;

  @Column({ name: 'descripcion', nullable: true })
  description: string;

  @Column({ name: 'zona' })
  zone: string;

  @Column({ name: 'este', type: 'double precision' })
  easting: number;

  @Column({ name: 'norte', type: 'double precision' })
  northing: number;

  @Column({ name: 'zona_utm' })
  utmZone: string;

  @OneToMany(() => Pole, (pole) => pole.location)
  poles: Pole[];

  @OneToMany(() => Manhole, (manhole) => manhole.location)
  manholes: Manhole[];
}
```

#### Características Especiales

- **Unicidad Compuesta**: Una ubicación queda definida por `easting + northing + utmZone`
- **Sistema UTM**: Utiliza coordenadas Universal Transverse Mercator
- **Cascada**: Al eliminar una ubicación, se eliminan postes y recámaras asociados

#### Endpoints

| Método | Ruta                   | Descripción             |
| ------ | ---------------------- | ----------------------- |
| POST   | `/api/v1/location`     | Crear nueva ubicación   |
| GET    | `/api/v1/location/:id` | Buscar ubicación por ID |
| PATCH  | `/api/v1/location/:id` | Actualizar ubicación    |

---

### 5. **Módulo de Operadores (Operator Module)**

#### Responsabilidades

- Registro de operadores de telecomunicaciones
- Gestión de tipos de servicio
- Relación con apoyos en infraestructura

#### Entidad: Operator

```typescript
@Entity({ name: 'operadores' })
export class Operator {
  @PrimaryGeneratedColumn('uuid', { name: 'operador_id' })
  id: string;

  @Column({ name: 'operador' })
  operatorName: string;

  @Column({ name: 'tipo_servicio' })
  serviceType: string;

  @OneToMany(() => PoleSupport, (support) => support.operator)
  poleSupports: PoleSupport[];

  @OneToMany(() => ManholeSupport, (support) => support.operator)
  manholeSupports: ManholeSupport[];
}
```

#### Endpoints

| Método | Ruta                   | Descripción                 |
| ------ | ---------------------- | --------------------------- |
| POST   | `/api/v1/operator`     | Crear nuevo operador        |
| GET    | `/api/v1/operator`     | Listar todos los operadores |
| GET    | `/api/v1/operator/:id` | Buscar operador por ID      |

---

### 6. **Módulo de Apoyos (Support Modules)**

Los módulos de apoyos gestionan la relación muchos-a-muchos entre operadores e infraestructura (postes/recámaras).

#### Pole Support Entity

```typescript
@Entity({ name: 'apoyos_poste' })
export class PoleSupport {
  @PrimaryColumn({ name: 'operador_id' })
  operatorId: string;

  @PrimaryColumn({ name: 'poste_id' })
  poleId: string;

  @PrimaryColumn({ name: 'fecha_instalacion', type: 'date' })
  installationDate: Date;

  @Column({ name: 'apoyos', type: 'int', default: 1 })
  supportCount: number;

  @ManyToOne(() => Operator, (operator) => operator.poleSupports, { onDelete: 'CASCADE' })
  operator: Operator;

  @ManyToOne(() => Pole, (pole) => pole.supports, { onDelete: 'CASCADE' })
  pole: Pole;
}
```

#### Manhole Support Entity

```typescript
@Entity({ name: 'apoyos_recamara' })
export class ManholeSupport {
  @PrimaryColumn({ name: 'operador_id' })
  operatorId: string;

  @PrimaryColumn({ name: 'recamara_id' })
  manholeId: string;

  @PrimaryColumn({ name: 'fecha_instalacion', type: 'date' })
  installationDate: Date;

  @Column({ name: 'apoyos', type: 'int', default: 1 })
  supportCount: number;

  @ManyToOne(() => Operator, (operator) => operator.manholeSupports, { onDelete: 'CASCADE' })
  operator: Operator;

  @ManyToOne(() => Manhole, (manhole) => manhole.supports, { onDelete: 'CASCADE' })
  manhole: Manhole;
}
```

**Características**:

- Clave primaria compuesta: `operatorId + poleId/manholeId + installationDate`
- Permite múltiples registros del mismo operador en la misma infraestructura en diferentes fechas
- Contador de apoyos físicos

---

## 📊 Modelo de Datos

### Diagrama Entidad-Relación

```mermaid
erDiagram
    LOCATION ||--o{ POLE : "tiene"
    LOCATION ||--o{ MANHOLE : "tiene"
    POLE ||--o{ POLE_SUPPORT : "recibe"
    MANHOLE ||--o{ MANHOLE_SUPPORT : "recibe"
    OPERATOR ||--o{ POLE_SUPPORT : "instala"
    OPERATOR ||--o{ MANHOLE_SUPPORT : "instala"

    LOCATION {
        uuid ubicacion_id PK
        string direccion
        string descripcion
        string zona
        double este
        double norte
        string zona_utm
    }

    POLE {
        uuid poste_id PK
        string numero_serial UK
        decimal altura
        decimal carga
        string propiedad
        string material
        string estado
        varchar ruta_fotos
        uuid ubicacion_id FK
    }

    MANHOLE {
        uuid recamara_id PK
        string numero_serial UK
        decimal largo
        decimal ancho
        decimal diametro
        string propiedad
        string zona
        string material
        string estado
        varchar ruta_fotos
        uuid ubicacion_id FK
    }

    OPERATOR {
        uuid operador_id PK
        string operador
        string tipo_servicio
    }

    POLE_SUPPORT {
        uuid operador_id PK,FK
        uuid poste_id PK,FK
        date fecha_instalacion PK
        int apoyos
    }

    MANHOLE_SUPPORT {
        uuid operador_id PK,FK
        uuid recamara_id PK,FK
        date fecha_instalacion PK
        int apoyos
    }
```

### Relaciones

1. **Location ↔ Pole**: Una ubicación puede tener múltiples postes (1:N)
2. **Location ↔ Manhole**: Una ubicación puede tener múltiples recámaras (1:N)
3. **Pole ↔ PoleSupport**: Un poste puede tener múltiples apoyos de diferentes operadores (1:N)
4. **Manhole ↔ ManholeSupport**: Una recámara puede tener múltiples apoyos (1:N)
5. **Operator ↔ PoleSupport**: Un operador puede instalar apoyos en múltiples postes (1:N)
6. **Operator ↔ ManholeSupport**: Un operador puede instalar apoyos en múltiples recámaras (1:N)

### Restricciones de Integridad

- **Unicidad de ubicación**: `(easting, northing, utmZone)` debe ser único
- **Unicidad de número serial**: Tanto postes como recámaras tienen `serialNumber` único
- **Cascada en eliminación**: Al eliminar una ubicación, se eliminan todos sus postes y recámaras
- **Cascada en apoyos**: Al eliminar un operador o infraestructura, se eliminan los apoyos relacionados

---

## 🔐 Autenticación y Autorización

### Sistema de Validación JWT con JWKS

El servicio implementa un sistema robusto de autenticación basado en JWT (JSON Web Tokens) con validación mediante JWKS (JSON Web Key Set).

#### Arquitectura de Autenticación

```mermaid
graph LR
    A[Cliente] -->|1. Login| B[User-Auth Service]
    B -->|2. JWT Token| A
    A -->|3. Request + JWT| C[Infrastructure Service]
    C -->|4. Get Public Key| D[JWKS Endpoint]
    D -->|5. Public Key| C
    C -->|6. Verify Token| C
    C -->|7. Check Whitelist| E[(Redis)]
    E -->|8. Token Valid| C
    C -->|9. Response| A
```

### Flujo de Validación

1. **Extracción del Token**: El token se extrae del header `Authorization` o de cookies
2. **Obtención de la Clave Pública**: Se obtiene desde el endpoint JWKS de `user-auth-service`
3. **Verificación de Firma**: Se valida la firma del token con la clave pública
4. **Validación de Claims**: Se verifican los claims estándar (exp, iat, aud, iss)
5. **Validación contra Whitelist**: Se verifica que el token exista en Redis
6. **Inyección del Usuario**: El payload se inyecta en el request como `user`

### Configuración de JWKS

```typescript
// Variables de entorno requeridas
JWT_ISSUER=http://localhost:3000/api/v1  // Emisor de tokens
JWKS_URI=http://localhost:3000/api/v1/auth/.well-known/jwks.json  // Endpoint JWKS
```

### Guards Implementados

#### 1. JwtAuthGuard

Valida que el token JWT sea válido y esté correctamente firmado.

```typescript
@UseGuards(JwtAuthGuard)
```

#### 2. JwtWhitelistGuard

Verifica que el token exista en la whitelist de Redis.

```typescript
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
```

### Decorator @CurrentUser

Permite acceder al payload del token en los controladores:

```typescript
@Post('/crear-nuevo-poste')
async create(
  @Body() dto: CreatePoleDto,
  @CurrentUser() user: JwtPayload
): Promise<Pole> {
  return this.poleService.create(dto, user.username);
}
```

### Interface JwtPayload

```typescript
interface JwtPayload {
  sub: string; // User ID
  username: string; // Username
  roles: string[]; // User roles
  iat: number; // Issued at
  exp: number; // Expiration
  jti: string; // Token ID
}
```

### Seguridad Adicional

- **Helmet**: Protección contra vulnerabilidades web comunes
- **CORS**: Configuración restrictiva de orígenes permitidos
- **Rate Limiting**: Throttler para prevenir ataques de fuerza bruta
- **Sanitización**: Middleware de sanitización XSS
- **Validación de DTOs**: Validación estricta de todas las entradas

---

## 🔌 Integración con Servicios Externos

### 1. Redis - Whitelist de Tokens

#### Propósito

Redis se utiliza como sistema de whitelist para tokens JWT, asegurando que solo tokens activos y válidos puedan acceder al servicio.

#### Configuración

```typescript
// Variables de entorno
REDIS_HOST = localhost;
REDIS_PORT = 6379;
REDIS_DB = 2; // Base de datos específica
REDIS_PASSWORD = // Opcional
  REDIS_KEY_TTL = 86400; // 24 horas en segundos
```

#### Estructura de Almacenamiento

```
whitelist:token:{tokenId} => {
  "userId": "uuid",
  "username": "usuario",
  "roles": ["admin"],
  "sessionId": "uuid",
  "createdAt": "timestamp"
}
```

#### Flujo de Validación contra Redis

```mermaid
sequenceDiagram
    participant Guard as JwtWhitelistGuard
    participant TokenSvc as TokenValidationService
    participant Redis as Redis Cache

    Guard->>TokenSvc: validateToken(tokenId)
    TokenSvc->>Redis: GET whitelist:token:{tokenId}
    alt Token existe
        Redis-->>TokenSvc: Token data
        TokenSvc-->>Guard: Valid
    else Token no existe
        Redis-->>TokenSvc: null
        TokenSvc-->>Guard: Unauthorized
    end
```

#### Ventajas del Sistema Whitelist

- ✅ **Revocación Inmediata**: Los tokens pueden ser invalidados al instante
- ✅ **Control de Sesiones**: Rastreo de sesiones activas por usuario
- ✅ **Logout Global**: Capacidad de cerrar todas las sesiones de un usuario
- ✅ **Seguridad Mejorada**: Doble validación (firma + whitelist)

### 2. RabbitMQ - Sistema de Auditoría

#### Propósito

RabbitMQ se utiliza para publicar eventos de auditoría de todas las operaciones críticas realizadas en la infraestructura.

#### Configuración

```typescript
// Variables de entorno
RABBITMQ_URI=amqp://guest:guest@localhost:5672
RABBITMQ_EXCHANGE=audit_events
RABBITMQ_PUBLISH_RETRIES=3
RABBITMQ_RETRY_DELAY=1000
```

#### Arquitectura de Mensajería

```mermaid
graph LR
    subgraph "Infrastructure Service"
        A[Pole Service] --> RMQ[RabbitMQ Service]
        B[Manhole Service] --> RMQ
        C[Location Service] --> RMQ
    end

    RMQ -->|Publish| D[RabbitMQ Exchange<br/>audit_events]

    D -->|Route| E[Queue: pole.created]
    D -->|Route| F[Queue: pole.updated]
    D -->|Route| G[Queue: manhole.created]
    D -->|Route| H[Queue: manhole.updated]
    D -->|Route| I[Queue: location.updated]

    E --> J[Audit Service<br/>Consumer]
    F --> J
    G --> J
    H --> J
    I --> J
```

#### Routing Keys Definidas

```typescript
AUDIT_ROUTING_KEYS = {
  POLE_CREATED: 'pole.created',
  POLE_UPDATED: 'pole.updated',
  MANHOLE_CREATED: 'manhole.created',
  MANHOLE_UPDATED: 'manhole.updated',
  LOCATION_UPDATED: 'location.updated',
  SUPPORT_CREATED: 'support.created',
};
```

#### Estructura del Evento

```typescript
interface EventPayload {
  eventId: string; // UUID único del evento
  timestamp: string; // ISO 8601 timestamp
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  user: string; // Username del usuario que ejecutó la acción
  entity: string; // Nombre de la entidad (POSTES, RECAMARAS, etc.)
  data: {
    oldData?: Record<string, unknown>; // Datos anteriores (en UPDATE)
    newData?: Record<string, unknown>; // Datos nuevos
  };
}
```

#### Ejemplo de Publicación

```typescript
await this.rabbitmqService.publishPoleCreated(user.username, {
  id: pole.id,
  serialNumber: pole.serialNumber,
  height: pole.height,
  load: pole.load,
  // ... resto de datos
});
```

#### Sistema de Reintentos

El servicio implementa un sistema de reintentos automáticos:

1. **Intento Inicial**: Publicación directa al exchange
2. **Reintentos**: Hasta 3 intentos con delay configurable (1s por defecto)
3. **Re-encolamiento**: Si todos los intentos fallan, se reencola el evento
4. **Logging**: Diferentes niveles de log según el resultado

### 3. PostgreSQL - Base de Datos Relacional

#### Configuración

```typescript
// Variables de entorno
DB_HOST = localhost;
DB_PORT = 5432;
DB_USERNAME = postgres;
DB_PASSWORD = password;
DB_NAME = infrastructure_db;
DB_SYNCHRONIZE = false; // NUNCA true en producción
DB_LOGGING = false; // Logging de queries SQL
```

#### Características de la Conexión

- **Pool de Conexiones**: Manejo eficiente de conexiones concurrentes
- **Migraciones**: Gestión de esquema mediante migraciones de TypeORM
- **Transacciones**: Soporte para operaciones transaccionales
- **Cascadas**: Configuradas en las relaciones para integridad referencial

---

## 🔄 Flujos de Operación

### Flujo 1: Creación de un Poste

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Guard
    participant Service
    participant DB
    participant RabbitMQ

    Client->>Controller: POST /pole
    Controller->>Guard: Validate JWT + Whitelist
    Guard-->>Controller: Authorized
    Controller->>Service: create(dto, username)
    Service->>DB: Check if location exists
    DB-->>Service: Location found
    Service->>DB: Insert new Pole
    DB-->>Service: Pole created
    Service->>RabbitMQ: publishPoleCreated()
    RabbitMQ-->>Service: Event published
    Service-->>Controller: Pole entity
    Controller-->>Client: 201 Created + Pole data
```

### Flujo 2: Actualización de Ubicación de Infraestructura

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Service
    participant DB
    participant RabbitMQ

    Client->>Controller: PATCH /pole/actualizar-poste/:id
    Controller->>Service: update(id, dto, username)
    Service->>DB: Find pole by ID
    DB-->>Service: Current pole data
    Service->>DB: Find new location
    DB-->>Service: New location data
    Service->>Service: Compare old vs new data
    Service->>DB: Update pole
    DB-->>Service: Updated pole

    alt Location changed
        Service->>RabbitMQ: publishLocationUpdated()
        RabbitMQ-->>Service: Event published
    end

    Service->>RabbitMQ: publishPoleUpdated()
    RabbitMQ-->>Service: Event published
    Service-->>Controller: Updated pole
    Controller-->>Client: 200 OK + Pole data
```

### Flujo 3: Carga de Fotografías

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Service
    participant FS as File System
    participant DB

    Client->>Controller: POST /pole/cargar-fotos/:id (multipart)
    Controller->>Controller: Validate files (max 2, 5MB, images)
    Controller->>Service: uploadPhotos(id, files)
    Service->>DB: Find pole by ID
    DB-->>Service: Pole entity
    Service->>Service: Check current photos count

    alt < 2 photos
        Service->>FS: Create directory uploads/poles/{id}
        FS-->>Service: Directory ready
        Service->>FS: Save files with timestamps
        FS-->>Service: Files saved
        Service->>DB: Update photoPath
        DB-->>Service: Updated
        Service-->>Controller: { message, files }
    else >= 2 photos
        Service-->>Controller: BadRequestException
    end

    Controller-->>Client: 200 OK + Files info
```

### Flujo 4: Creación de Apoyo (Support)

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant Service
    participant DB
    participant RabbitMQ

    Client->>Controller: POST /pole-supports
    Controller->>Service: create(dto, username)
    Service->>DB: Verify pole exists
    DB-->>Service: Pole found
    Service->>DB: Verify operator exists
    DB-->>Service: Operator found
    Service->>DB: Insert PoleSupport
    DB-->>Service: Support created
    Service->>RabbitMQ: publishSupportCreated()
    RabbitMQ-->>Service: Event published
    Service-->>Controller: PoleSupport entity
    Controller-->>Client: 201 Created
```

---

## 📡 API Endpoints

### Documentación Swagger

El servicio expone documentación interactiva de la API mediante Swagger en:

```
http://localhost:2000/api/v1/docs
```

> **Nota**: Swagger solo está habilitado en entornos de desarrollo.

### Resumen de Endpoints

#### Autenticación

Todos los endpoints requieren autenticación mediante JWT Bearer Token.

```http
Authorization: Bearer <JWT_TOKEN>
```

---

#### 🗼 Postes (Poles)

| Método | Endpoint                            | Descripción              | Auth |
| ------ | ----------------------------------- | ------------------------ | ---- |
| POST   | `/api/v1/pole`                      | Crear nuevo poste        | ✅   |
| GET    | `/api/v1/pole`                      | Listar todos los postes  | ✅   |
| GET    | `/api/v1/pole/:id`                  | Obtener poste por ID     | ✅   |
| PATCH  | `/api/v1/pole/:id`                  | Actualizar poste         | ✅   |
| POST   | `/api/v1/pole/:id/photos`           | Cargar fotos (multipart) | ✅   |
| GET    | `/api/v1/pole/:id/photos`           | Listar fotos del poste   | ✅   |
| GET    | `/api/v1/pole/:id/photos/:filename` | Obtener foto específica  | ✅   |
| DELETE | `/api/v1/pole/:id/photos/:filename` | Eliminar foto            | ✅   |

**CreatePoleDto**:

```typescript
{
  serialNumber: string; // Número serial único
  height: number; // Altura en metros
  load: number; // Carga soportada
  ownership: string; // Propiedad (EMTEL, Privado, etc.)
  material: string; // Material (Concreto, Madera, etc.)
  state: string; // Estado (Bueno, Regular, Malo)
  locationId: string; // UUID de la ubicación
}
```

---

#### 🔲 Recámaras (Manholes)

| Método | Endpoint                                       | Descripción                 | Auth |
| ------ | ---------------------------------------------- | --------------------------- | ---- |
| POST   | `/api/v1/manhole/crear-nueva-recamara`         | Crear nueva recámara        | ✅   |
| GET    | `/api/v1/manhole/consultar-recamaras`          | Listar todas las recámaras  | ✅   |
| GET    | `/api/v1/manhole/consultar-recamara-id/id=:id` | Obtener recámara por ID     | ✅   |
| PATCH  | `/api/v1/manhole/actualizar-recamara/:id`      | Actualizar recámara         | ✅   |
| POST   | `/api/v1/manhole/cargar-fotos/:id`             | Cargar fotos (multipart)    | ✅   |
| GET    | `/api/v1/manhole/consultar-fotos/:id`          | Listar fotos de la recámara | ✅   |
| GET    | `/api/v1/manhole/foto/:id/:filename`           | Obtener foto específica     | ✅   |
| DELETE | `/api/v1/manhole/eliminar-foto/:id/:filename`  | Eliminar foto               | ✅   |

**CreateManholeDto**:

```typescript
{
  serialNumber: string;      // Número serial único
  length?: number;           // Largo (para rectangular)
  width?: number;            // Ancho (para rectangular)
  diameter?: number;         // Diámetro (para circular)
  ownership: string;         // Propiedad
  manholeZone: string;       // Zona de la recámara
  material: string;          // Material
  state: string;             // Estado
  locationId: string;        // UUID de la ubicación
}
```

---

#### 📍 Ubicaciones (Locations)

| Método | Endpoint               | Descripción             | Auth |
| ------ | ---------------------- | ----------------------- | ---- |
| POST   | `/api/v1/location`     | Crear nueva ubicación   | ✅   |
| GET    | `/api/v1/location/:id` | Buscar ubicación por ID | ✅   |
| PATCH  | `/api/v1/location/:id` | Actualizar ubicación    | ✅   |

**CreateLocationDto**:

```typescript
{
  address: string;           // Dirección física
  description?: string;      // Descripción adicional
  zone: string;              // Zona
  easting: number;           // Coordenada Este (UTM)
  northing: number;          // Coordenada Norte (UTM)
  utmZone: string;           // Zona UTM (ej: "18N")
}
```

---

#### 👥 Operadores (Operators)

| Método | Endpoint               | Descripción                 | Auth |
| ------ | ---------------------- | --------------------------- | ---- |
| POST   | `/api/v1/operator`     | Crear nuevo operador        | ✅   |
| GET    | `/api/v1/operator`     | Listar todos los operadores | ✅   |
| GET    | `/api/v1/operator/:id` | Buscar operador por ID      | ✅   |

**CreateOperatorDto**:

```typescript
{
  operatorName: string; // Nombre del operador
  serviceType: string; // Tipo de servicio (Internet, TV, Telefonía)
}
```

---

#### 🔗 Apoyos en Postes (Pole Supports)

| Método | Endpoint                                        | Descripción               | Auth |
| ------ | ----------------------------------------------- | ------------------------- | ---- |
| POST   | `/api/v1/pole-support/crear-apoyo`              | Crear apoyo en poste      | ✅   |
| GET    | `/api/v1/pole-support/consultar-apoyos/:poleId` | Listar apoyos de un poste | ✅   |

**CreatePoleSupportDto**:

```typescript
{
  operatorId: string; // UUID del operador
  poleId: string; // UUID del poste
  installationDate: Date; // Fecha de instalación (ISO 8601)
  supportCount: number; // Cantidad de apoyos (default: 1)
}
```

---

#### 🔗 Apoyos en Recámaras (Manhole Supports)

| Método | Endpoint                                              | Descripción                   | Auth |
| ------ | ----------------------------------------------------- | ----------------------------- | ---- |
| POST   | `/api/v1/manhole-support/crear-apoyo`                 | Crear apoyo en recámara       | ✅   |
| GET    | `/api/v1/manhole-support/consultar-apoyos/:manholeId` | Listar apoyos de una recámara | ✅   |

**CreateManholeSupportDto**:

```typescript
{
  operatorId: string; // UUID del operador
  manholeId: string; // UUID de la recámara
  installationDate: Date; // Fecha de instalación (ISO 8601)
  supportCount: number; // Cantidad de apoyos (default: 1)
}
```

---

### Códigos de Respuesta HTTP

| Código | Descripción                                                    |
| ------ | -------------------------------------------------------------- |
| 200    | OK - Operación exitosa                                         |
| 201    | Created - Recurso creado exitosamente                          |
| 400    | Bad Request - Datos inválidos o faltantes                      |
| 401    | Unauthorized - Token inválido o expirado                       |
| 403    | Forbidden - Token no está en whitelist                         |
| 404    | Not Found - Recurso no encontrado                              |
| 409    | Conflict - Conflicto de unicidad (ej: serial number duplicado) |
| 429    | Too Many Requests - Rate limit excedido                        |
| 500    | Internal Server Error - Error del servidor                     |

---

## ⚙️ Configuración y Despliegue

### Variables de Entorno

Crear archivo `.env` en la raíz del proyecto:

```bash
# Aplicación
NODE_ENV=development
PORT=2000
API_PREFIX=api/v1

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:4200

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=infrastructure_db
DB_SYNCHRONIZE=false
DB_LOGGING=false

# JWT
JWT_ISSUER=http://localhost:3000/api/v1
JWKS_URI=http://localhost:3000/api/v1/auth/.well-known/jwks.json

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=2
REDIS_PASSWORD=
REDIS_KEY_TTL=86400

# RabbitMQ
RABBITMQ_URI=amqp://guest:guest@localhost:5672
RABBITMQ_EXCHANGE=audit_events
RABBITMQ_PUBLISH_RETRIES=3
RABBITMQ_RETRY_DELAY=1000

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

### Validación de Configuración

El servicio utiliza **Joi** para validar todas las variables de entorno al inicio:

```typescript
// src/config/validation.ts
export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').required(),
  PORT: Joi.number().default(2000),
  // ... resto de validaciones
});
```

Si alguna variable requerida falta o tiene un formato inválido, la aplicación **NO ARRANCARÁ**.

### Despliegue con PM2

El proyecto incluye configuración para PM2:

```bash
# Modo desarrollo
npm run start:dev

# Modo producción con PM2
npm run build
npm run start:prod:pm2
```

#### Configuración PM2 (ecosystem.config.js)

```javascript
module.exports = {
  apps: [
    {
      name: 'infrastructure-service',
      script: './dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
```

### Docker (Opcional)

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3032

CMD ["node", "dist/main.js"]
```

**docker-compose.yml**:

```yaml
version: '3.8'

services:
  infrastructure-service:
    build: .
    ports:
      - '2000:2000'
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    depends_on:
      - postgres
      - redis
      - rabbitmq

  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: infrastructure_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'

  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports:
      - '5672:5672'
      - '15672:15672'

volumes:
  postgres_data:
```

---

## 💻 Desarrollo Local

### Prerrequisitos

- Node.js 20.x o superior
- PostgreSQL 12.x o superior
- Redis 6.x o superior
- RabbitMQ 3.x o superior
- npm 9.x o superior

### Instalación

```bash
# 1. Clonar repositorio
git clone https://github.com/dffernandez11/infrastructure-service.git
cd infrastructure-service

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# 4. Crear base de datos
psql -U postgres
CREATE DATABASE infrastructure_db;
\q

# 5. Ejecutar migraciones (si existen)
npm run migration:run

# 6. Iniciar servicios externos (Docker)
docker-compose up -d postgres redis rabbitmq

# 7. Iniciar en modo desarrollo
npm run start:dev
```

### Scripts Disponibles

```bash
# Desarrollo
npm run start:dev          # Modo desarrollo con hot-reload
npm run start:debug        # Modo debug

# Build
npm run build              # Compilar TypeScript

# Producción
npm run start:prod         # Modo producción
npm run start:prod:pm2     # Producción con PM2

# Testing
npm run test               # Tests unitarios
npm run test:watch         # Tests en modo watch
npm run test:cov           # Tests con coverage
npm run test:e2e           # Tests end-to-end

# Linting
npm run lint               # ESLint

# Formateo
npm run format             # Prettier
```

### Estructura de Desarrollo

```bash
# Crear nueva entidad
nest g module infrastructure/domains/new-entity
nest g controller infrastructure/domains/new-entity
nest g service infrastructure/domains/new-entity
nest g class infrastructure/domains/new-entity/entities/new-entity.entity

# Crear DTO
nest g class infrastructure/domains/new-entity/dto/create-new-entity.dto
nest g class infrastructure/domains/new-entity/dto/update-new-entity.dto
```

### Debugging

**VSCode launch.json**:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug NestJS",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "start:debug"],
      "port": 9229,
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

### Testing

```bash
# Testear un módulo específico
npm test -- pole.service.spec.ts

# Generar reporte de coverage
npm run test:cov
```

---

## 🤝 Contribución

### Estándares de Código

1. **TypeScript Strict Mode**: Activado
2. **ESLint**: Configuración estricta
3. **Prettier**: Formateo automático
4. **Commits**: Conventional Commits

### Flujo de Desarrollo

1. Crear rama desde `develop`: `git checkout -b feature/nueva-funcionalidad`
2. Implementar cambios con tests
3. Ejecutar linter y tests: `npm run lint && npm test`
4. Commit con mensaje descriptivo
5. Push y crear Pull Request

---

## 📄 Licencia

**UNLICENSED** - Propiedad privada de EMTEL S.A. E.S.P.

---

## 👨‍💻 Autor

**Ing. Diego Felipe Fernández**  
EMTEL S.A. E.S.P.  
Servicio de Gestión de Infraestructura de Telecomunicaciones

---

## 📞 Soporte

Para soporte técnico o consultas, contactar al equipo de desarrollo de EMTEL S.A. E.S.P.

---

**Última actualización**: Diciembre 2025  
**Versión del documento**: 1.0.0
