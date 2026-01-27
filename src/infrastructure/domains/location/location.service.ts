import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Location } from './entities/location.entity';

import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

import { RabbitMQService } from '../../../rabbitmq/rabbitmq.service';

/**
 * Servicio responsable de gestionar las ubicaciones dentro del sistema.
 * Incluye operaciones (crear, consultar y actualizar) y generación de eventos de auditoría.
 */
@Injectable()
export class LocationService {
  constructor(
    private readonly rabbitmqService: RabbitMQService,

    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  /**
   * Crea una nueva ubicación en la base de datos.
   *
   * @param dto Objeto con los datos de la nueva ubicación.
   * @returns La ubicación almacenada en la base de datos.
   */
  async create(dto: CreateLocationDto): Promise<Location> {
    const location = this.locationRepository.create(dto);
    return await this.locationRepository.save(location);
  }

  /**
   * Busca una ubicación por su ID
   *
   * @param id UUID de la ubicación
   * @returns La ubicación encontrada o lanza una excepción si no existe.
   * @throws NotFoundException si la ubicación no existe.
   */
  async findOne(id: string): Promise<Location> {
    const location = await this.locationRepository.findOneBy({ id });
    if (!location) {
      throw new NotFoundException(`Ubicación con ID ${id} no encontrada`);
    }

    return location;
  }

  /**
   * Actualiza los datos de una ubicación existente y egenera un evento de auditoría.
   * El evento registra el antes y después, además de la entidad relacionada (poste/recámara).
   *
   * @param id UUID de la ubicación a actualizar.
   * @param dto Datos nuevos para actualizar la ubicación.
   * @param user Usuario autenticado que realiza la operación.
   * @returns Ubicación actualizada.
   * @throws NotFoundException si la ubicación no existe.
   */
  async update(id: string, dto: UpdateLocationDto, user: string): Promise<Location> {
    const location = await this.locationRepository.findOneBy({ id });

    if (!location) {
      throw new NotFoundException(`Ubicación con ID: ${id} no encontrada`);
    }

    // Capturar estado anterior
    const previousData = {
      address: location.address,
      description: location.description,
      zone: location.zone,
      easting: location.easting,
      northing: location.northing,
      utmZone: location.utmZone,
    };

    // Aplicar cambios y guardar
    const updated = this.locationRepository.merge(location, dto);
    const saved = await this.locationRepository.save(updated);

    // Capturar estado actual
    const nextData = {
      address: saved.address,
      description: saved.description,
      zone: saved.zone,
      easting: saved.easting,
      northing: saved.northing,
      utmZone: saved.utmZone,
    };

    await this.rabbitmqService.publishLocationUpdated(user, previousData, nextData);

    return saved;
  }
}
