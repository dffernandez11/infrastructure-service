import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateManholeDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'EM987654321' })
  serialNumber: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 1.5, required: false })
  length?: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 1.2, required: false })
  width?: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 0.9, required: false })
  diameter?: number;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Emtel' })
  ownership: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Peatonal' })
  manholeZone: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Metalica' })
  material: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Bueno' })
  state: string;

  @IsUUID()
  @ApiProperty({ example: 'uuid de la ubicacion' })
  locationId: string;
}
