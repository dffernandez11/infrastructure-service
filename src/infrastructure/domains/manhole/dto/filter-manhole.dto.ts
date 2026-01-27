import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../shared/dto/pagination.dto';

/**
 * DTO para filtrar y paginar consultas de Recámaras.
 * Extiende PaginationDto para incluir parámetros de paginación.
 */
export class FilterManholeDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filtro por número serial (búsqueda parcial)',
    example: 'REC123',
  })
  @IsOptional()
  @IsString()
  serialNumber?: string;

  @ApiPropertyOptional({
    description: 'Filtro por material de la recámara',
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
    description: 'Filtro por estado de la recámara',
    example: 'activo',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'Filtro por zona de la recámara',
    example: 'subterranea',
  })
  @IsOptional()
  @IsString()
  manholeZone?: string;

  @ApiPropertyOptional({
    description: 'Filtro por dirección de ubicación (búsqueda parcial)',
    example: 'Avenida Central',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'Filtro por zona de ubicación',
    example: 'sur',
  })
  @IsOptional()
  @IsString()
  zone?: string;

  @ApiPropertyOptional({
    description: 'Largo mínimo de la recámara',
    example: 1.5,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minLength?: number;

  @ApiPropertyOptional({
    description: 'Largo máximo de la recámara',
    example: 3.0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxLength?: number;

  @ApiPropertyOptional({
    description: 'Ancho mínimo de la recámara',
    example: 1.0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minWidth?: number;

  @ApiPropertyOptional({
    description: 'Ancho máximo de la recámara',
    example: 2.0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxWidth?: number;

  @ApiPropertyOptional({
    description: 'Diámetro mínimo de la recámara',
    example: 0.5,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minDiameter?: number;

  @ApiPropertyOptional({
    description: 'Diámetro máximo de la recámara',
    example: 1.5,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDiameter?: number;
}
