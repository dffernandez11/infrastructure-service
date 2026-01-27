import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsUUID } from 'class-validator';

export class CreatePoleDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'EM123456789' })
  serialNumber: string;

  @IsNumber()
  @ApiProperty({ example: 9.5 })
  height: number;

  @IsNumber()
  @ApiProperty({ example: 450 })
  load: number;

  @IsString()
  @ApiProperty({ example: 'Emtel' })
  ownership: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Concreto' })
  material: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Bueno' })
  state: string;

  @IsUUID()
  @ApiProperty({ example: 'uuid-de-la-ubicacion' })
  locationId: string;
}
