import { PartialType } from '@nestjs/swagger';
import { CreatePoleDto } from './create-pole.dto';

/**
 * DTO para la actualización de un poste (Pole).
 * Hereda de CreatePoleDto con todos los campos opcionales.
 */
export class UpdatePoleDto extends PartialType(CreatePoleDto) {}
