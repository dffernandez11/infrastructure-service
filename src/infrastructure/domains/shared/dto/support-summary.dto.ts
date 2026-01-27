import { ApiProperty } from '@nestjs/swagger';

export class SupportSummaryDto {
  @ApiProperty({ example: 'Tigo', description: 'Nombre del operador' })
  operator: string;

  @ApiProperty({
    example: 'Fibra Óptica 4H',
    description: 'Tipo de servicio prestado por el operador',
  })
  serviceType: string;

  @ApiProperty({ example: 2, description: 'Cantidad de apoyos instalados' })
  supportCount: number;

  @ApiProperty({ example: '2025-05-29', description: 'Fecha en que se instaló el apoyo' })
  installationDate: string;
}
