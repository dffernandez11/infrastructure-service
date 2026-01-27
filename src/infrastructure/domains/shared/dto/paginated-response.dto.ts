import { ApiProperty } from '@nestjs/swagger';

/**
 * Metadatos de paginación para respuestas paginadas.
 */
export class PaginationMetaDto {
  @ApiProperty({ description: 'Página actual', example: 1 })
  page: number;

  @ApiProperty({ description: 'Registros por página', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total de registros', example: 100 })
  total: number;

  @ApiProperty({ description: 'Total de páginas', example: 10 })
  totalPages: number;
}

/**
 * DTO genérico para respuestas paginadas.
 * Contiene los datos y metadatos de paginación.
 */
export class PaginatedResponseDto<T> {
  @ApiProperty({ description: 'Datos de la página actual', isArray: true })
  data: T[];

  @ApiProperty({ description: 'Metadatos de paginación', type: PaginationMetaDto })
  meta: PaginationMetaDto;

  constructor(data: T[], page: number, limit: number, total: number) {
    this.data = data;
    this.meta = {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
