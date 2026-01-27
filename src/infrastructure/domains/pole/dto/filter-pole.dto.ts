import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../shared/dto/pagination.dto';

/**
 * DTO para filtrar y paginar consultas de Postes.
 * Extiende PaginationDto para incluir parámetros de paginación.
 */
export class FilterPoleDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filtro por número serial (búsqueda parcial)',
    example: 'ABC123',
  })
  @IsOptional()
  @IsString()
  serialNumber?: string;

  @ApiPropertyOptional({
    description: 'Filtro por material del poste',
    example: 'concreto',
  })
  @IsOptional()
  @IsString()
  material?: string;

  @ApiPropertyOptional({
    description: 'Filtro por propietario',
    example: 'publico',
  })
  @IsOptional()
  @IsString()
  ownership?: string;

  @ApiPropertyOptional({
    description: 'Filtro por estado del poste',
    example: 'activo',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'Filtro por dirección de ubicación (búsqueda parcial)',
    example: 'Calle Principal',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'Filtro por zona de ubicación',
    example: 'norte',
  })
  @IsOptional()
  @IsString()
  zone?: string;

  @ApiPropertyOptional({
    description: 'Altura mínima del poste',
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minHeight?: number;

  @ApiPropertyOptional({
    description: 'Altura máxima del poste',
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxHeight?: number;

  @ApiPropertyOptional({
    description: 'Carga mínima del poste',
    example: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minLoad?: number;

  @ApiPropertyOptional({
    description: 'Carga máxima del poste',
    example: 500,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxLoad?: number;
}
