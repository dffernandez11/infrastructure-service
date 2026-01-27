# Documentación API - Servicio de Infraestructura

## Tabla de Contenidos

1. [Información General](#información-general)
2. [Autenticación](#autenticación)
3. [Códigos de Estado HTTP](#códigos-de-estado-http)
4. [Módulos](#módulos)
   - [Postes (Pole)](#módulo-postes-pole)
   - [Recámaras (Manhole)](#módulo-recámaras-manhole)
   - [Ubicaciones (Location)](#módulo-ubicaciones-location)
   - [Operadores (Operator)](#módulo-operadores-operator)
   - [Apoyos de Postes (Pole-Support)](#módulo-apoyos-de-postes-pole-support)
   - [Apoyos de Recámaras (Manhole-Support)](#módulo-apoyos-de-recámaras-manhole-support)

---

## Información General

### Base URL

```
http://localhost:3032/api/v1
```

> **Nota:** La URL base puede variar dependiendo del ambiente (desarrollo, staging, producción).

### Formato de Datos

- **Request Body:** JSON (`application/json`)
- **Response Body:** JSON (`application/json`)
- **Archivos:** `multipart/form-data` (para carga de imágenes)

### Convenciones

- Los IDs principales son UUIDs (v4), pero los endpoints de consulta admiten también Números de Serie.
- Las fechas se envían en formato ISO 8601 (`YYYY-MM-DD`)
- Los números decimales usan punto (`.`) como separador

---

## Autenticación

Todos los endpoints requieren autenticación mediante **JWT Bearer Token**.

### Header de Autenticación

```http
Authorization: Bearer <access_token>
```

### Ejemplo

```http
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **Importante:** Si el token no es válido, está expirado o no está en la whitelist de Redis, recibirá un error `401 Unauthorized`.

---

## Códigos de Estado HTTP

| Código | Descripción                             |
| ------ | --------------------------------------- |
| `200`  | Operación exitosa                       |
| `201`  | Recurso creado exitosamente             |
| `400`  | Error de validación o datos incorrectos |
| `401`  | No autenticado o token inválido         |
| `403`  | Prohibido - Sin permisos                |
| `404`  | Recurso no encontrado                   |
| `500`  | Error interno del servidor              |

### Formato de Error Estándar

```json
{
  "statusCode": 400,
  "message": "Descripción del error",
  "error": "Bad Request"
}
```

---

## Módulo: Postes (Pole)

Los postes son estructuras verticales utilizadas para soportar cables eléctricos y de telecomunicaciones.

### Endpoints Disponibles

- [Crear Poste](#crear-poste)
- [Listar Todos los Postes](#listar-todos-los-postes)
- [Obtener Poste por ID o Serial](#obtener-poste-por-id-o-serial)
- [Actualizar Poste](#actualizar-poste)
- [Cargar Fotos del Poste](#cargar-fotos-del-poste)
- [Listar Fotos del Poste](#listar-fotos-del-poste)
- [Obtener Foto Específica](#obtener-foto-específica-del-poste)
- [Eliminar Foto](#eliminar-foto-del-poste)

---

### Crear Poste

Crea un nuevo poste en el sistema.

**Endpoint:** `POST /pole`

**Autenticación:** Requerida

**Requisitos:**

- La ubicación debe existir en la base de datos

**Request Body:**

```json
{
  "serialNumber": "EM123456789",
  "height": 9.5,
  "load": 450,
  "ownership": "Emtel",
  "material": "Concreto",
  "state": "Bueno",
  "locationId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Campos:**

| Campo          | Tipo   | Requerido | Validación      | Descripción                                            |
| -------------- | ------ | --------- | --------------- | ------------------------------------------------------ |
| `serialNumber` | string | Sí        | No vacío, único | Número de serie del poste                              |
| `height`       | number | Sí        | Número decimal  | Altura del poste en metros                             |
| `load`         | number | Sí        | Número decimal  | Capacidad de carga en kg                               |
| `ownership`    | string | Sí        | No vacío        | Propietario del poste                                  |
| `material`     | string | Sí        | No vacío        | Material de construcción (ej: Concreto, Madera, Metal) |
| `state`        | string | Sí        | No vacío        | Estado del poste (ej: Bueno, Regular, Malo)            |
| `locationId`   | string | Sí        | UUID válido     | ID de la ubicación asociada                            |

**Response (201 Created):**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "serialNumber": "EM123456789",
  "height": 9.5,
  "load": 450,
  "ownership": "Emtel",
  "material": "Concreto",
  "state": "Bueno",
  "photoPath": null,
  "location": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "address": "Av. Insurgentes Sur 1602",
    "description": "Ubicado en la esquina noreste de la avenida",
    "zone": "Urbana",
    "easting": 485394.75,
    "northing": 2145287.32,
    "utmZone": "14Q"
  }
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida o ubicación no encontrada
- `401 Unauthorized`: Token inválido o no proporcionado
- `409 Conflict`: El número de serie ya existe

---

### Listar Todos los Postes

Obtiene una lista de todos los postes registrados.

**Endpoint:** `GET /pole`

**Autenticación:** Requerida

**Query Params:**

| Parámetro      | Tipo   | Descripción                                 | Ejemplo           |
| -------------- | ------ | ------------------------------------------- | ----------------- |
| `page`         | number | Número de página (Default: 1)               | `1`               |
| `limit`        | number | Resultados por página (Default: 10)         | `10`              |
| `serialNumber` | string | Filtro por número serial (búsqueda parcial) | `ABC123`          |
| `material`     | string | Filtro por material                         | `Concreto`        |
| `ownership`    | string | Filtro por propietario                      | `Emtel`           |
| `state`        | string | Filtro por estado                           | `Bueno`           |
| `address`      | string | Filtro por dirección (búsqueda parcial)     | `Calle Principal` |
| `zone`         | string | Filtro por zona de ubicación                | `Norte`           |
| `minHeight`    | number | Altura mínima                               | `8.5`             |
| `maxHeight`    | number | Altura máxima                               | `12.0`            |
| `minLoad`      | number | Carga mínima                                | `300`             |
| `maxLoad`      | number | Carga máxima                                | `600`             |

**Response (200 OK):**

```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "serialNumber": "EM123456789",
    "height": 9.5,
    "load": 450,
    "ownership": "Emtel",
    "material": "Concreto",
    "state": "Bueno",
    "photoPath": "poles/123e4567-e89b-12d3-a456-426614174000",
    "location": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "address": "Av. Insurgentes Sur 1602",
      "zone": "Urbana",
      "easting": 485394.75,
      "northing": 2145287.32,
      "utmZone": "14Q"
    }
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido o no proporcionado

---

### Obtener Poste por ID o Serial

Obtiene un poste específico por su ID.

**Endpoint:** `GET /pole/:id`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo   | Descripción                    |
| --------- | ------ | ------------------------------ |
| `id`      | string | UUID o Número Serial del poste |

**Ejemplo:** `GET /pole/123e4567-e89b-12d3-a456-426614174000`

**Response (200 OK):**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "serialNumber": "EM123456789",
  "height": 9.5,
  "load": 450,
  "ownership": "Emtel",
  "material": "Concreto",
  "state": "Bueno",
  "photoPath": "poles/123e4567-e89b-12d3-a456-426614174000",
  "location": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "address": "Av. Insurgentes Sur 1602",
    "zone": "Urbana",
    "easting": 485394.75,
    "northing": 2145287.32,
    "utmZone": "14Q"
  },
  "supports": []
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido o no proporcionado
- `404 Not Found`: Poste no encontrado

---

### Actualizar Poste

Actualiza la información de un poste existente.

**Endpoint:** `PATCH /pole/:id`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción               |
| --------- | ---- | ------------------------- |
| `id`      | UUID | ID del poste a actualizar |

**Request Body:**

> **Nota:** Todos los campos son opcionales. Solo envíe los campos que desea actualizar.

```json
{
  "serialNumber": "EM987654321",
  "height": 10.0,
  "state": "Regular"
}
```

**Campos Permitidos:**

| Campo          | Tipo   | Validación      |
| -------------- | ------ | --------------- |
| `serialNumber` | string | No vacío, único |
| `height`       | number | Número decimal  |
| `load`         | number | Número decimal  |
| `ownership`    | string | No vacío        |
| `material`     | string | No vacío        |
| `state`        | string | No vacío        |
| `locationId`   | string | UUID válido     |

**Response (200 OK):**

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "serialNumber": "EM987654321",
  "height": 10.0,
  "load": 450,
  "ownership": "Emtel",
  "material": "Concreto",
  "state": "Regular",
  "photoPath": "poles/123e4567-e89b-12d3-a456-426614174000",
  "location": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "address": "Av. Insurgentes Sur 1602",
    "description": "Ubicado en la esquina noreste de la avenida",
    "zone": "Urbana",
    "easting": 485394.75,
    "northing": 2145287.32,
    "utmZone": "14Q"
  }
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida o ubicación no encontrada
- `401 Unauthorized`: Token inválido
- `404 Not Found`: Poste no encontrado

---

### Cargar Fotos del Poste

Carga imágenes para un poste existente (máximo 2 fotos).

**Endpoint:** `POST /pole/:id/photos`

**Autenticación:** Requerida

**Content-Type:** `multipart/form-data`

**Path Params:**

| Parámetro | Tipo   | Descripción                    |
| --------- | ------ | ------------------------------ |
| `id`      | string | UUID o Número Serial del poste |

**Form Data:**

| Campo    | Tipo   | Requerido | Descripción                 |
| -------- | ------ | --------- | --------------------------- |
| `photos` | File[] | Sí        | Máximo 2 archivos de imagen |

**Restricciones de Archivo:**

- **Cantidad:** Máximo 2 imágenes
- **Tamaño:** 5MB por archivo
- **Formatos:** JPG, JPEG, PNG, GIF

**Ejemplo (usando cURL):**

```bash
curl -X POST \
  http://localhost:3002/api/v1/pole/123e4567-e89b-12d3-a456-426614174000/photos \
  -H 'Authorization: Bearer <token>' \
  -F 'photos=@/path/to/image1.jpg' \
  -F 'photos=@/path/to/image2.jpg'
```

**Response (200 OK):**

```json
{
  "poleId": "123e4567-e89b-12d3-a456-426614174000",
  "photosUploaded": 2,
  "paths": ["photo-1702312345678.png", "photo-1702312345679.jpg"]
}
```

**Errores Posibles:**

- `400 Bad Request`: Archivos inválidos, límite excedido o formato no soportado
- `401 Unauthorized`: Token inválido
- `404 Not Found`: Poste no encontrado

---

### Listar Fotos del Poste

Obtiene la lista de fotos disponibles para un poste.

**Endpoint:** `GET /pole/:id/photos`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo   | Descripción                    |
| --------- | ------ | ------------------------------ |
| `id`      | string | UUID o Número Serial del poste |

**Response (200 OK):**

```json
{
  "poleId": "123e4567-e89b-12d3-a456-426614174000",
  "photos": [
    {
      "filename": "photo-1702312345678.jpg",
      "url": "/pole/123e4567-e89b-12d3-a456-426614174000/photos/photo-1702312345678.jpg"
    },
    {
      "filename": "photo-1702312345679.jpg",
      "url": "/pole/123e4567-e89b-12d3-a456-426614174000/photos/photo-1702312345679.jpg"
    }
  ]
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Poste no encontrado o sin fotos

---

### Obtener Foto Específica del Poste

Descarga o visualiza una foto específica de un poste.

**Endpoint:** `GET /pole/:id/photos/:filename`

**Autenticación:** Requerida

**Path Params:**

| Parámetro  | Tipo   | Descripción                    |
| ---------- | ------ | ------------------------------ |
| `id`       | string | UUID o Número Serial del poste |
| `filename` | string | Nombre del archivo de la foto  |

**Ejemplo:** `GET /pole/123e4567-e89b-12d3-a456-426614174000/photos/photo-1702312345678.jpg`

**Response (200 OK):**

- **Content-Type:** `image/jpeg`, `image/png`, etc. (según el tipo de archivo)
- **Content-Disposition:** `inline; filename="photo-1702312345678.jpg"`
- **Body:** Archivo binario de imagen

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Foto o poste no encontrado

---

### Eliminar Foto del Poste

Elimina una foto específica de un poste.

**Endpoint:** `DELETE /pole/:id/photos/:filename`

**Autenticación:** Requerida

**Path Params:**

| Parámetro  | Tipo   | Descripción                    |
| ---------- | ------ | ------------------------------ |
| `id`       | string | UUID o Número Serial del poste |
| `filename` | string | Nombre del archivo a eliminar  |

**Response (200 OK):**

```json
{
  "poleId": "123e4567-e89b-12d3-a456-426614174000",
  "filename": "photo-1702312345678.jpg",
  "delete": true
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Foto o poste no encontrado

---

## Módulo: Recámaras (Manhole)

Las recámaras son estructuras subterráneas utilizadas para alojar cables y equipos de telecomunicaciones.

### Endpoints Disponibles

- [Crear Recámara](#crear-recámara)
- [Listar Todas las Recámaras](#listar-todas-las-recámaras)
- [Obtener Recámara por ID o Serial](#obtener-recámara-por-id-o-serial)
- [Actualizar Recámara](#actualizar-recámara)
- [Cargar Fotos de la Recámara](#cargar-fotos-de-la-recámara)
- [Listar Fotos de la Recámara](#listar-fotos-de-la-recámara)
- [Obtener Foto Específica](#obtener-foto-específica-de-la-recámara)
- [Eliminar Foto](#eliminar-foto-de-la-recámara)

---

### Crear Recámara

Crea una nueva recámara en el sistema.

**Endpoint:** `POST /manhole`

**Autenticación:** Requerida

**Requisitos:** Ubicación debe existir

**Request Body:**

```json
{
  "serialNumber": "EM987654321",
  "length": 1.5,
  "width": 1.2,
  "diameter": 0.9,
  "ownership": "Emtel",
  "manholeZone": "Peatonal",
  "material": "Metalica",
  "state": "Bueno",
  "locationId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Campos:**

| Campo          | Tipo   | Requerido | Validación      | Descripción                                    |
| -------------- | ------ | --------- | --------------- | ---------------------------------------------- |
| `serialNumber` | string | Sí        | No vacío, único | Número de serie de la recámara                 |
| `length`       | number | No        | Número decimal  | Largo en metros (para recámaras rectangulares) |
| `width`        | number | No        | Número decimal  | Ancho en metros (para recámaras rectangulares) |
| `diameter`     | number | No        | Número decimal  | Diámetro en metros (para recámaras circulares) |
| `ownership`    | string | Sí        | No vacío        | Propietario de la recámara                     |
| `manholeZone`  | string | Sí        | No vacío        | Zona de la recámara (ej: Peatonal, Vehicular)  |
| `material`     | string | Sí        | No vacío        | Material de construcción                       |
| `state`        | string | Sí        | No vacío        | Estado de la recámara                          |
| `locationId`   | string | Sí        | UUID válido     | ID de la ubicación asociada                    |

> **Nota:** Dependiendo del tipo de recámara, use `length` y `width` para rectangulares, o `diameter` para circulares.

**Response (201 Created):**

```json
{
  "id": "223e4567-e89b-12d3-a456-426614174000",
  "serialNumber": "EM987654321",
  "length": 1.5,
  "width": 1.2,
  "diameter": 0.9,
  "ownership": "Emtel",
  "manholeZone": "Peatonal",
  "material": "Metalica",
  "state": "Bueno",
  "photoPath": null,
  "location": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "address": "Av. Insurgentes Sur 1602",
    "zone": "Urbana",
    "easting": 485394.75,
    "northing": 2145287.32,
    "utmZone": "14Q"
  }
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida o ubicación no encontrada
- `401 Unauthorized`: Token inválido
- `409 Conflict`: El número de serie ya existe

---

### Listar Todas las Recámaras

Obtiene una lista de todas las recámaras registradas.

**Endpoint:** `GET /manhole`

**Autenticación:** Requerida

**Query Params:**

| Parámetro      | Tipo   | Descripción                                 | Ejemplo       |
| -------------- | ------ | ------------------------------------------- | ------------- |
| `page`         | number | Número de página (Default: 1)               | `1`           |
| `limit`        | number | Resultados por página (Default: 10)         | `10`          |
| `serialNumber` | string | Filtro por número serial (búsqueda parcial) | `REC123`      |
| `material`     | string | Filtro por material                         | `Concreto`    |
| `ownership`    | string | Filtro por propietario                      | `Emtel`       |
| `state`        | string | Filtro por estado                           | `Bueno`       |
| `manholeZone`  | string | Filtro por zona de la recámara              | `Peatonal`    |
| `address`      | string | Filtro por dirección (búsqueda parcial)     | `Av. Central` |
| `zone`         | string | Filtro por zona de ubicación                | `Centro`      |
| `minLength`    | number | Largo mínimo                                | `1.0`         |
| `maxLength`    | number | Largo máximo                                | `2.0`         |
| `minWidth`     | number | Ancho mínimo                                | `0.8`         |
| `maxWidth`     | number | Ancho máximo                                | `1.5`         |
| `minDiameter`  | number | Diámetro mínimo                             | `0.6`         |
| `maxDiameter`  | number | Diámetro máximo                             | `1.2`         |

**Response (200 OK):**

```json
[
  "data": [
    {
      "id": "223e4567-e89b-12d3-a456-426614174000",
      "serialNumber": "EM987654321",
      "length": 1.5,
      "width": 1.2,
      "diameter": 0.9,
      "ownership": "Emtel",
      "manholeZone": "Peatonal",
      "material": "Metalica",
      "state": "Bueno",
      "photoPath": "manholes/223e4567-e89b-12d3-a456-426614174000",
      "location": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "address": "Av. Insurgentes Sur 1602",
        "description": "Ubicado en la esquina noreste de la avenida",
        "zone": "Urbana",
        "easting": 485394.75,
        "northing": 2145287.32,
        "utmZone": "14Q"
      }
    },
    {
      "id": "223e4567-e89b-12d3-a456-426614174000",
      "serialNumber": "EM987654321",
      "length": 1.3,
      "width": 1.1,
      "diameter": 0.8,
      "ownership": "Emtel",
      "manholeZone": "Peatonal",
      "material": "Metalica",
      "state": "Bueno",
      "photoPath": "manholes/223e4567-e89b-12d3-a456-426614174000",
      "location": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "address": "Av. Insurgentes Sur 1602",
        "description": "Ubicado en la esquina noreste de la avenida",
        "zone": "Urbana",
        "easting": 436594.75,
        "northing": 2941247.32,
        "utmZone": "14Q"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 2,
    "totalPages": 1
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido

---

### Obtener Recámara por ID o Serial

Obtiene una recámara específica por su ID.

**Endpoint:**

| Method | Path           | Description                             | Auth      |
| ------ | -------------- | --------------------------------------- | --------- |
| GET    | `/manhole/:id` | Obtener recámara por ID o Número Serial | Requerida |

**Path Params:**

| Parámetro | Tipo   | Descripción                         |
| --------- | ------ | ----------------------------------- |
| `id`      | string | UUID o Número Serial de la recámara |

**Ejemplo:** `GET /manhole/223e4567-e89b-12d3-a456-426614174000`

**Response (200 OK):**

```json
{
  "id": "223e4567-e89b-12d3-a456-426614174000",
  "serialNumber": "EM987654321",
  "length": 1.5,
  "width": 1.2,
  "diameter": 0.9,
  "ownership": "Emtel",
  "manholeZone": "Peatonal",
  "material": "Metalica",
  "state": "Bueno",
  "photoPath": "manholes/223e4567-e89b-12d3-a456-426614174000",
  "location": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "address": "Av. Insurgentes Sur 1602",
    "description": "Ubicado en la esquina noreste de la avenida",
    "zone": "Urbana",
    "easting": 485394.75,
    "northing": 2145287.32,
    "utmZone": "14Q"
  }
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Recámara no encontrada

---

### Actualizar Recámara

Actualiza la información de una recámara existente.

**Endpoint:** `PATCH /manhole/:id`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción                    |
| --------- | ---- | ------------------------------ |
| `id`      | UUID | ID de la recámara a actualizar |

**Request Body:**

> **Nota:** Todos los campos son opcionales. Solo envíe los campos que desea actualizar.

```json
{
  "state": "Regular",
  "manholeZone": "Vehicular"
}
```

**Campos Permitidos:**

| Campo          | Tipo   | Validación      |
| -------------- | ------ | --------------- |
| `serialNumber` | string | No vacío, único |
| `length`       | number | Número decimal  |
| `width`        | number | Número decimal  |
| `diameter`     | number | Número decimal  |
| `ownership`    | string | No vacío        |
| `manholeZone`  | string | No vacío        |
| `material`     | string | No vacío        |
| `state`        | string | No vacío        |
| `locationId`   | string | UUID válido     |
| `photoPath`    | string | Ruta válida     |

**Response (200 OK):**

```json
{
  "id": "223e4567-e89b-12d3-a456-426614174000",
  "serialNumber": "EM987654321",
  "length": 1.5,
  "width": 1.2,
  "diameter": 0.9,
  "ownership": "Emtel",
  "manholeZone": "Vehicular",
  "material": "Metalica",
  "state": "Regular",
  "photoPath": "manholes/223e4567-e89b-12d3-a456-426614174000",
  "location": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "address": "Av. Insurgentes Sur 1602",
    "description": "Ubicado en la esquina noreste de la avenida",
    "zone": "Urbana",
    "easting": 485394.75,
    "northing": 2145287.32,
    "utmZone": "14Q"
  }
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida o ubicación no encontrada
- `401 Unauthorized`: Token inválido
- `404 Not Found`: Recámara no encontrada

---

### Cargar Fotos de la Recámara

Carga imágenes para una recámara existente (máximo 2 fotos).

**Endpoint:** `POST /manhole/:id/photos`

**Autenticación:** Requerida

**Content-Type:** `multipart/form-data`

**Path Params:**

| Parámetro | Tipo   | Descripción                         |
| --------- | ------ | ----------------------------------- |
| `id`      | string | UUID o Número Serial de la recámara |

**Form Data:**

| Campo    | Tipo   | Requerido | Descripción                 |
| -------- | ------ | --------- | --------------------------- |
| `photos` | File[] | Sí        | Máximo 2 archivos de imagen |

**Restricciones de Archivo:**

- **Cantidad:** Máximo 2 imágenes
- **Tamaño:** 5MB por archivo
- **Formatos:** JPG, JPEG, PNG, GIF

**Response (200 OK):**

```json
{
  "manholeId": "223e4567-e89b-12d3-a456-426614174000",
  "photosUploaded": 2,
  "paths": ["photo-1702312345680.jpg", "photo-1702312345681.jpg"]
}
```

**Errores Posibles:**

- `400 Bad Request`: Archivos inválidos, límite excedido o formato no soportado
- `401 Unauthorized`: Token inválido
- `404 Not Found`: Recámara no encontrada

---

### Listar Fotos de la Recámara

Obtiene la lista de fotos disponibles para una recámara.

**Endpoint:** `GET /manhole/:id/photos`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo   | Descripción                         |
| --------- | ------ | ----------------------------------- |
| `id`      | string | UUID o Número Serial de la recámara |

**Response (200 OK):**

```json
{
  "manholeId": "223e4567-e89b-12d3-a456-426614174000",
  "photos": [
    {
      "filename": "photo-1702312345680.jpg",
      "url": "/manhole/223e4567-e89b-12d3-a456-426614174000/photos/photo-1702312345680.jpg"
    },
    {
      "filename": "photo-1702312345681.jpg",
      "url": "/manhole/223e4567-e89b-12d3-a456-426614174000/photos/photo-1702312345681.jpg"
    }
  ]
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Recámara no encontrada o sin fotos

---

### Obtener Foto Específica de la Recámara

Descarga o visualiza una foto específica de una recámara.

**Endpoint:** `GET /manhole/:id/photos/:filename`

**Autenticación:** Requerida

**Path Params:**

| Parámetro  | Tipo   | Descripción                         |
| ---------- | ------ | ----------------------------------- |
| `id`       | string | UUID o Número Serial de la recámara |
| `filename` | string | Nombre del archivo de la foto       |

**Response (200 OK):**

- **Content-Type:** `image/jpeg`, `image/png`, etc.
- **Content-Disposition:** `inline; filename="photo-1702312345680.jpg"`
- **Body:** Archivo binario de imagen

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Foto o recámara no encontrada

---

### Eliminar Foto de la Recámara

Elimina una foto específica de una recámara.

**Endpoint:** `DELETE /manhole/:id/photos/:filename`

**Autenticación:** Requerida

**Path Params:**

| Parámetro  | Tipo   | Descripción                         |
| ---------- | ------ | ----------------------------------- |
| `id`       | string | UUID o Número Serial de la recámara |
| `filename` | string | Nombre del archivo a eliminar       |

**Response (200 OK):**

```json
{
  "manholeId": "223e4567-e89b-12d3-a456-426614174000",
  "filename": "photo-1702312345680.jpg",
  "deleted": true
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Foto o recámara no encontrada

---

## Módulo: Ubicaciones (Location)

Las ubicaciones representan coordenadas geográficas en formato UTM donde se encuentran los postes y recámaras.

### Endpoints Disponibles

- [Crear Ubicación](#crear-ubicación)
- [Obtener Ubicación por ID](#obtener-ubicación-por-id)
- [Actualizar Ubicación](#actualizar-ubicación)

---

### Crear Ubicación

Crea una nueva ubicación en el sistema usando coordenadas UTM.

**Endpoint:** `POST /location`

**Autenticación:** Requerida

**Request Body:**

```json
{
  "address": "Av. Insurgentes Sur 1602",
  "description": "Ubicado en la esquina noreste de la avenida",
  "zone": "Urbana",
  "easting": 485394.75,
  "northing": 2145287.32,
  "utmZone": "14Q"
}
```

**Campos:**

| Campo         | Tipo   | Requerido | Validación     | Descripción                              |
| ------------- | ------ | --------- | -------------- | ---------------------------------------- |
| `address`     | string | Sí        | No vacío       | Dirección física de la ubicación         |
| `description` | string | No        | -              | Descripción adicional sobre la ubicación |
| `zone`        | string | Sí        | No vacío       | Zona o sector (ej: Urbana, Rural)        |
| `easting`     | number | Sí        | Número decimal | Coordenada UTM Este (Easting)            |
| `northing`    | number | Sí        | Número decimal | Coordenada UTM Norte (Northing)          |
| `utmZone`     | string | Sí        | No vacío       | Zona UTM en formato estándar (ej: 14Q)   |

> **Nota:** La combinación de `easting`, `northing` y `utmZone` debe ser única.

**Response (201 Created):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "address": "Av. Insurgentes Sur 1602",
  "description": "Ubicado en la esquina noreste de la avenida",
  "zone": "Urbana",
  "easting": 485394.75,
  "northing": 2145287.32,
  "utmZone": "14Q"
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida
- `401 Unauthorized`: Token inválido
- `409 Conflict`: Las coordenadas ya existen en el sistema

---

### Obtener Ubicación por ID

Obtiene una ubicación específica por su ID.

**Endpoint:** `GET /location/:id`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción        |
| --------- | ---- | ------------------ |
| `id`      | UUID | ID de la ubicación |

**Ejemplo:** `GET /location/550e8400-e29b-41d4-a716-446655440000`

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "address": "Av. Insurgentes Sur 1602",
  "description": "Ubicado en la esquina noreste de la avenida",
  "zone": "Urbana",
  "easting": "485394.75",
  "northing": "2145287.32",
  "utmZone": "14Q"
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Ubicación no encontrada

---

### Actualizar Ubicación

Actualiza la información de una ubicación existente.

**Endpoint:** `PATCH /location/:id`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción                     |
| --------- | ---- | ------------------------------- |
| `id`      | UUID | ID de la ubicación a actualizar |

**Request Body:**

> **Nota:** Todos los campos son opcionales. Solo envíe los campos que desea actualizar.

```json
{
  "address": "Av. Insurgentes Sur 1602, Piso 3",
  "description": "Actualizado: ahora incluye información del piso",
  "zone": "Urbana-Centro"
}
```

**Campos Permitidos:**

| Campo         | Tipo   | Validación     |
| ------------- | ------ | -------------- |
| `address`     | string | No vacío       |
| `description` | string | -              |
| `zone`        | string | No vacío       |
| `easting`     | number | Número decimal |
| `northing`    | number | Número decimal |
| `utmZone`     | string | No vacío       |

> **Advertencia:** Modificar las coordenadas (`easting`, `northing`, `utmZone`) puede afectar a todos los postes y recámaras asociados.

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "address": "Av. Insurgentes Sur 1602, Piso 3",
  "description": "Actualizado: ahora incluye información del piso",
  "zone": "Urbana-Centro",
  "easting": "485394.75",
  "northing": "2145287.32",
  "utmZone": "14Q"
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida
- `401 Unauthorized`: Token inválido
- `404 Not Found`: Ubicación no encontrada
- `409 Conflict`: Las nuevas coordenadas ya existen

---

## Módulo: Operadores (Operator)

Los operadores son empresas de telecomunicaciones que prestan servicios y tienen apoyos instalados en postes y recámaras.

### Endpoints Disponibles

- [Crear Operador](#crear-operador)
- [Listar Todos los Operadores](#listar-todos-los-operadores)
- [Obtener Operador por ID](#obtener-operador-por-id)

---

### Crear Operador

Crea un nuevo operador en el sistema.

**Endpoint:** `POST /operator`

**Autenticación:** Requerida

**Request Body:**

```json
{
  "operatorName": "Emtel",
  "serviceType": "Fibra Optica"
}
```

**Campos:**

| Campo          | Tipo   | Requerido | Validación | Descripción                                                     |
| -------------- | ------ | --------- | ---------- | --------------------------------------------------------------- |
| `operatorName` | string | Sí        | No vacío   | Nombre del operador                                             |
| `serviceType`  | string | Sí        | No vacío   | Tipo de servicio que presta (ej: Fibra Óptica, Telefonía Móvil) |

**Response (201 Created):**

```json
{
  "id": "650e8400-e29b-41d4-a716-446655440000",
  "operatorName": "Emtel",
  "serviceType": "Fibra Optica"
}
```

**Errores Posibles:**

- `400 Bad Request`: Validación fallida
- `401 Unauthorized`: Token inválido

---

### Listar Todos los Operadores

Obtiene una lista de todos los operadores registrados.

**Endpoint:** `GET /operator`

**Autenticación:** Requerida

**Query Params:** Ninguno

**Response (200 OK):**

```json
[
  {
    "id": "650e8400-e29b-41d4-a716-446655440000",
    "operatorName": "Emtel",
    "serviceType": "Fibra Optica"
  },
  {
    "id": "750e8400-e29b-41d4-a716-446655440000",
    "operatorName": "Tigo",
    "serviceType": "Telefonía Móvil"
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido

---

### Obtener Operador por ID

Obtiene un operador específico por su ID.

**Endpoint:** `GET /operator/:id`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción     |
| --------- | ---- | --------------- |
| `id`      | UUID | ID del operador |

**Ejemplo:** `GET /operator/id` (con `id` como query param o en el path según la implementación)

**Response (200 OK):**

```json
{
  "id": "650e8400-e29b-41d4-a716-446655440000",
  "operatorName": "Emtel",
  "serviceType": "Fibra Optica"
}
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: Operador no encontrado

---

## Módulo: Apoyos de Postes (Pole-Support)

Los apoyos de postes representan la infraestructura instalada por operadores en postes existentes.

### Endpoints Disponibles

- [Asignar Apoyo a Poste](#asignar-apoyo-a-poste)
- [Listar Apoyos de un Poste](#listar-apoyos-de-un-poste)
- [Resumen de Apoyos del Poste](#resumen-de-apoyos-del-poste)

---

### Asignar Apoyo a Poste

Registra un nuevo apoyo instalado por un operador en un poste específico.

**Endpoint:** `POST /pole-supports`

**Autenticación:** Requerida

**Requisitos:**

- El poste debe existir en la base de datos.
- El operador debe existir en la base de datos.

**Request Body:**

```json
{
  "serialNumber": "EM123456789",
  "operatorName": "Emtel",
  "serviceType": "Internet Satelital",
  "supportCount": 2,
  "installationDate": "2025-02-25"
}
```

**Campos:**

| Campo              | Tipo   | Requerido | Validación             | Descripción                                           |
| ------------------ | ------ | --------- | ---------------------- | ----------------------------------------------------- |
| `serialNumber`     | string | Sí        | No vacío               | Número de serie del poste donde se instalará el apoyo |
| `operatorName`     | string | Sí        | No vacío               | Nombre del operador que instala el apoyo              |
| `serviceType`      | string | Sí        | No vacío               | Tipo de servicio del operador                         |
| `supportCount`     | number | Sí        | Entero positivo        | Cantidad de apoyos instalados                         |
| `installationDate` | string | Sí        | Fecha ISO (YYYY-MM-DD) | Fecha de instalación del apoyo                        |

> **Nota:** El sistema buscará automáticamente el poste por su número de serie y el operador por nombre y tipo de servicio.

**Response (201 Created):**

```json
{
  "operatorId": "650e8400-e29b-41d4-a716-446655440000",
  "poleId": "0a446541-cc92-4400-a186-33d2ed06a4b3",
  "supportCount": 2,
  "installationDate": "2025-02-25",
  "operator": {
    "id": "650e8400-e29b-41d4-a716-446655440000",
    "operatorName": "Emtel",
    "serviceType": "Internet Satelital"
  },
  "pole": {
    "id": "0a446541-cc92-4400-a186-33d2ed06a4b3",
    "serialNumber": "EM123456789",
    "height": "12.50",
    "load": "650.00",
    "ownership": "Movistar",
    "material": "Concreto",
    "state": "Bueno",
    "photoPath": "./fotos/postes/EM123456789/"
  }
}
```

> **Nota:** La ruta puede devolver `null` en el campo `photoPath` si el poste no tiene una foto asociada.

**Errores Posibles:**

- `400 Bad Request`: Validación fallida, poste no encontrado u operador no encontrado
- `401 Unauthorized`: Token inválido

---

### Listar Apoyos de un Poste

Obtiene todos los apoyos instalados en un poste específico.

**Endpoint:** `GET /pole-supports/pole/:poleId`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción  |
| --------- | ---- | ------------ |
| `poleId`  | UUID | ID del poste |

**Ejemplo:** `GET /pole-supports/pole/123e4567-e89b-12d3-a456-426614174000`

**Response (200 OK):**

```json
[
  {
    "operatorId": "650e8400-e29b-41d4-a716-446655440000",
    "poleId": "850e8400-e29b-41d4-a716-446655440000",
    "supportCount": 2,
    "installationDate": "2025-02-25",
    "operator": {
      "id": "650e8400-e29b-41d4-a716-446655440000",
      "operatorName": "Emtel",
      "serviceType": "Internet Satelital"
    }
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: No se encontraron apoyos para este poste

---

### Resumen de Apoyos del Poste

Obtiene un resumen simplificado de los apoyos instalados en un poste.

**Endpoint:** `GET /pole-supports/:id/supports`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción  |
| --------- | ---- | ------------ |
| `id`      | UUID | ID del poste |

**Ejemplo:** `GET /pole-supports/123e4567-e89b-12d3-a456-426614174000/supports`

**Response (200 OK):**

```json
[
  {
    "operator": "Tigo",
    "serviceType": "Fibra Óptica 4H",
    "supportCount": 2,
    "installationDate": "2025-05-29"
  },
  {
    "operator": "Emtel",
    "serviceType": "Internet Satelital",
    "supportCount": 1,
    "installationDate": "2025-02-25T05:00:00.000Z"
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: No se encontraron apoyos para este poste

---

## Módulo: Apoyos de Recámaras (Manhole-Support)

Los apoyos de recámaras representan la infraestructura instalada por operadores en recámaras existentes.

### Endpoints Disponibles

- [Asignar Apoyo a Recámara](#asignar-apoyo-a-recámara)
- [Listar Apoyos de una Recámara](#listar-apoyos-de-una-recámara)
- [Resumen de Apoyos de la Recámara](#resumen-de-apoyos-de-la-recámara)

---

### Asignar Apoyo a Recámara

Registra un nuevo apoyo instalado por un operador en una recámara específica.

**Endpoint:** `POST /manhole-supports`

**Autenticación:** Requerida

**Request Body:**

```json
{
  "serialNumber": "EM987654321",
  "operatorName": "Emtel",
  "serviceType": "Telefonía Móvil",
  "supportCount": 2,
  "installationDate": "2025-03-10"
}
```

**Campos:**

| Campo              | Tipo   | Requerido | Validación             | Descripción                                                |
| ------------------ | ------ | --------- | ---------------------- | ---------------------------------------------------------- |
| `serialNumber`     | string | Sí        | No vacío               | Número de serie de la recámara donde se instalará el apoyo |
| `operatorName`     | string | Sí        | No vacío               | Nombre del operador que instala el apoyo                   |
| `serviceType`      | string | Sí        | No vacío               | Tipo de servicio del operador                              |
| `supportCount`     | number | Sí        | Entero positivo        | Cantidad de apoyos instalados                              |
| `installationDate` | string | Sí        | Fecha ISO (YYYY-MM-DD) | Fecha de instalación del apoyo                             |

**Response (201 Created):**

```json
{
  "operatorId": "650e8400-e29b-41d4-a716-446655440000",
  "manholeId": "223e4567-e89b-12d3-a456-426614174000",
  "supportCount": 2,
  "installationDate": "2025-03-10",
  "operator": {
    "id": "650e8400-e29b-41d4-a716-446655440000",
    "operatorName": "Emtel",
    "serviceType": "Telefonía Móvil"
  },
  "manhole": {
    "id": "223e4567-e89b-12d3-a456-426614174000",
    "serialNumber": "EM987654321",
    "length": "1.50",
    "width": "1.20",
    "diameter": "0.90",
    "ownership": "NONE",
    "manholeZone": "Peatonal",
    "material": "Metalica",
    "state": "Bueno",
    "photoPath": "./fotos/recamara/EM987654321/"
  }
}
```

> **Nota:** La ruta puede devolver `null` en el campo `photoPath` si la recámara no tiene una foto asociada.

**Errores Posibles:**

- `400 Bad Request`: Validación fallida, recámara no encontrada u operador no encontrado
- `401 Unauthorized`: Token inválido

---

### Listar Apoyos de una Recámara

Obtiene todos los apoyos instalados en una recámara específica.

**Endpoint:** `GET /manhole-supports/manhole/:manholeId`

**Autenticación:** Requerida

**Path Params:**

| Parámetro   | Tipo | Descripción       |
| ----------- | ---- | ----------------- |
| `manholeId` | UUID | ID de la recámara |

**Ejemplo:** `GET /manhole-supports/manhole/223e4567-e89b-12d3-a456-426614174000`

**Response (200 OK):**

```json
[
  {
    "id": "950e8400-e29b-41d4-a716-446655440000",
    "supportCount": 2,
    "installationDate": "2025-03-10",
    "operator": {
      "id": "650e8400-e29b-41d4-a716-446655440000",
      "operatorName": "Emtel",
      "serviceType": "Telefonía Móvil"
    }
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: No se encontraron apoyos para esta recámara

---

### Resumen de Apoyos de la Recámara

Obtiene un resumen simplificado de los apoyos instalados en una recámara.

**Endpoint:** `GET /manhole-supports/:id/supports`

**Autenticación:** Requerida

**Path Params:**

| Parámetro | Tipo | Descripción       |
| --------- | ---- | ----------------- |
| `id`      | UUID | ID de la recámara |

**Ejemplo:** `GET /manhole-supports/223e4567-e89b-12d3-a456-426614174000/supports`

**Response (200 OK):**

```json
[
  {
    "operator": "Tigo",
    "serviceType": "Fibra Óptica 4H",
    "supportCount": 3,
    "installationDate": "2025-06-15T05:00:00.000Z"
  },
  {
    "operator": "Emtel",
    "serviceType": "Telefonía Móvil",
    "supportCount": 2,
    "installationDate": "2025-03-10T05:00:00.000Z"
  }
]
```

**Errores Posibles:**

- `401 Unauthorized`: Token inválido
- `404 Not Found`: No se encontraron apoyos para esta recámara

---

## Apéndice

### Notas Importantes

1. **Autenticación Global**: Todos los endpoints requieren un JWT válido en el header `Authorization`.

2. **Validación de Token**: El token debe estar presente en la whitelist de Redis. Tokens revocados o expirados generarán un error `401`.

3. **Manejo de Archivos**: Las imágenes se almacenan en el sistema de archivos local con organización por tipo de recurso (`poles/` o `manholes/`).

4. **Coordenadas UTM**: El sistema utiliza coordenadas UTM para precisión geográfica. Asegúrese de proporcionar coordenadas válidas.

5. **Relaciones de Datos**:

   - Un poste/recámara pertenece a una ubicación
   - Un apoyo está asociado a un poste/recámara y a un operador
   - Los operadores se identifican por la combinación de nombre y tipo de servicio

6. **Números de Serie**: Los números de serie de postes y recámaras deben ser únicos en todo el sistema.

### Ejemplos de Flujos Comunes

#### Flujo 1: Registrar un Nuevo Poste con Ubicación

1. Crear ubicación: `POST /location`
2. Crear poste con `locationId`: `POST /pole`
3. Cargar fotos del poste: `POST /pole/:id/photos`

#### Flujo 2: Asignar Apoyo a un Poste Existente

1. Verificar que el operador existe: `GET /operator`
2. Si no existe, crear operador: `POST /operator`
3. Asignar apoyo usando el número de serie del poste: `POST /pole-supports`

#### Flujo 3: Consultar Información Completa de un Poste

1. Obtener datos del poste: `GET /pole/:id`
2. Obtener apoyos instalados: `GET /pole-supports/:id/supports`
3. Listar fotos disponibles: `GET /pole/:id/photos`

---

**Versión del Documento:** 1.0  
**Última Actualización:** 2025-12-11  
**Servicio:** infrastructure-service  
**Puerto por Defecto:** 3002
