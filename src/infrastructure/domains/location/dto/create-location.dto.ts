import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO para la creación de una ubicación (Location).
 * Utiliza coordenadas en formato UTM (Universal Transverse Mercator).
 */
export class CreateLocationDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    example: 'Av. Insurgentes Sur 1602',
    description: 'Dirección física de la ubicación',
  })
  address: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'Ubicado en la esquina noreste de la avenida',
    required: false,
    description: 'Descripción adicional sobre la ubicación',
  })
  description?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    example: 'Urbana',
    description: 'Zona o sector en el que se ubica',
  })
  zone: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    example: 485394.75,
    description: 'Coordenada UTM Este (Easting)',
  })
  easting: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    example: 2145287.32,
    description: 'Coordenada UTM Norte (Northing)',
  })
  northing: number;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    example: '14Q',
    description: 'Zona UTM en formato estándar',
  })
  utmZone: string;
}
