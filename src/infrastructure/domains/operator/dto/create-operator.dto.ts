import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateOperatorDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Emtel' })
  operatorName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: 'Fibra Optica' })
  serviceType: string;
}
