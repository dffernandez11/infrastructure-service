import { PartialType } from '@nestjs/swagger';
import { CreateLocationDto } from './create-location.dto';

/**
 * DTO para la actualización de una ubicación (Location).
 * Hereda de CreateLocationDto con todos los campos opcionales.
 */
export class UpdateLocationDto extends PartialType(CreateLocationDto) {}
