import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateManholeSupportDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'EM123456789-0', description: 'Número serial de la recámara' })
  serialNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Emtel', description: 'Nombre del operador' })
  operatorName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Telefonía Móvil', description: 'Tipo de servicio del operador' })
  serviceType: string;

  @IsInt()
  @ApiProperty({ example: 1, description: 'Cantidad de apoyos instalados' })
  supportCount: number;

  @IsDateString()
  @ApiProperty({ example: '2025-03-10', description: 'Fecha de instalación del apoyo' })
  installationDate: string;
}
