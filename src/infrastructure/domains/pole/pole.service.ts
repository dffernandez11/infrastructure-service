import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { join } from 'path';

import { Pole } from './entities/pole.entity';

import { CreatePoleDto } from './dto/create-pole.dto';
import { UpdatePoleDto } from './dto/update-pole.dto';
import { FilterPoleDto } from './dto/filter-pole.dto';

import { FileStorageService } from '../shared/services/file-storage.service';
import { PaginatedResponseDto } from '../shared/dto/paginated-response.dto';

import { LocationService } from '../location/location.service';
import { RabbitMQService } from '../../../rabbitmq/rabbitmq.service';

/**
 * Servicio encargado de gestionar las operaciones CRUD de Postes.
 * Emite eventos de auditoría para inserciones y actualizaciones.
 */
@Injectable()
export class PoleService {
  private readonly logger = new Logger(PoleService.name);

  constructor(
    private readonly rabbitmqService: RabbitMQService,

    @InjectRepository(Pole)
    private readonly poleRepository: Repository<Pole>,

    private readonly locationService: LocationService,
    private readonly fileStorageService: FileStorageService,
  ) {}

  /**
   * Busca un poste por su número serial.
   *
   * @param serialNumber Número serial del poste.
   * @returns El poste encontrado.
   * @throws NotFoundException Si el poste no existe.
   */
  async findBySerialNumber(serialNumber: string): Promise<Pole> {
    const pole = await this.poleRepository.findOneBy({ serialNumber });
    if (!pole) {
      throw new NotFoundException(`Poste con número serial ${serialNumber} no encontrado`);
    }
    return pole;
  }

  /**
   * Busca un poste por su ID o Número Serial.
   *
   * @param term UUID o Número Serial del poste.
   * @returns El poste encontrado con su ubicación.
   * @throws NotFoundException Si el poste no existe.
   */
  async findOne(term: string): Promise<Pole> {
    let pole: Pole | null;

    if (isUUID(term)) {
      pole = await this.poleRepository.findOne({
        where: { id: term },
        relations: ['location'],
      });
    } else {
      pole = await this.poleRepository.findOne({
        where: { serialNumber: term },
        relations: ['location'],
      });
    }

    if (!pole) {
      throw new NotFoundException(`Poste con termino '${term}' no encontrado`);
    }
    return pole;
  }

  /**
   * Obtiene todos los postes con paginación y filtros opcionales.
   *
   * @param filters Filtros y parámetros de paginación
   * @returns Respuesta paginada con postes y metadatos
   */
  async findAll(filters: FilterPoleDto): Promise<PaginatedResponseDto<Pole>> {
    const { page = 1, limit = 10, ...filterParams } = filters;

    // Crear query builder
    const queryBuilder = this.poleRepository
      .createQueryBuilder('pole')
      .leftJoinAndSelect('pole.location', 'location');

    // Aplicar filtros dinámicamente
    if (filterParams.serialNumber) {
      queryBuilder.andWhere('pole.serialNumber ILIKE :serialNumber', {
        serialNumber: `%${filterParams.serialNumber}%`,
      });
    }

    if (filterParams.material) {
      queryBuilder.andWhere('pole.material = :material', {
        material: filterParams.material,
      });
    }

    if (filterParams.ownership) {
      queryBuilder.andWhere('pole.ownership = :ownership', {
        ownership: filterParams.ownership,
      });
    }

    if (filterParams.state) {
      queryBuilder.andWhere('pole.state = :state', {
        state: filterParams.state,
      });
    }

    if (filterParams.address) {
      queryBuilder.andWhere('location.address ILIKE :address', {
        address: `%${filterParams.address}%`,
      });
    }

    if (filterParams.zone) {
      queryBuilder.andWhere('location.zone = :zone', {
        zone: filterParams.zone,
      });
    }

    if (filterParams.minHeight !== undefined) {
      queryBuilder.andWhere('pole.height >= :minHeight', {
        minHeight: filterParams.minHeight,
      });
    }

    if (filterParams.maxHeight !== undefined) {
      queryBuilder.andWhere('pole.height <= :maxHeight', {
        maxHeight: filterParams.maxHeight,
      });
    }

    if (filterParams.minLoad !== undefined) {
      queryBuilder.andWhere('pole.load >= :minLoad', {
        minLoad: filterParams.minLoad,
      });
    }

    if (filterParams.maxLoad !== undefined) {
      queryBuilder.andWhere('pole.load <= :maxLoad', {
        maxLoad: filterParams.maxLoad,
      });
    }

    // Obtener total de registros
    const total = await queryBuilder.getCount();

    // Aplicar paginación
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Obtener resultados
    const data = await queryBuilder.getMany();

    return new PaginatedResponseDto(data, page, limit, total);
  }

  /**
   * Crea un nuevo poste asociado a una ubicación existente.
   * Genera un evento de auditoría al registrar correctamente.
   *
   * @param dto Objeto con los datos del nuevo poste.
   * @param user Usuario autenticado que realiza la operación.
   * @returns Datos del poste almacenado en la base de datos.
   * @throws BadRequestException Si la ubicación proporcionada no existe.
   */
  async create(dto: CreatePoleDto, user: string): Promise<Pole> {
    const location = await this.locationService.findOne(dto.locationId);
    if (!location) {
      throw new BadRequestException(`Ubicación con ID ${dto.locationId} no encontrada`);
    }

    const pole = this.poleRepository.create({
      ...dto,
      location,
    });
    const saved = await this.poleRepository.save(pole);

    // Capturar el estado
    const newData = {
      id: saved.id,
      serialNumber: saved.serialNumber,
      heigth: saved.height,
      load: saved.load,
      ownership: saved.ownership,
      material: saved.material,
      state: saved.state,
      location: {
        id: location.id,
        address: location.address,
        description: location.description,
        zone: location.zone,
        easting: location.easting,
        northing: location.northing,
        utmZone: location.utmZone,
      },
    };

    await this.rabbitmqService.publishPoleCreated(user, newData);

    return saved;
  }

  /**
   * Actualiza un poste existente.
   * Genera un evento de auditoría registrando el estado anterior y el nuevo.
   *
   * @param id UUID del poste a actualizar.
   * @param dto Objeto con los datos nuevos del poste.
   * @param user Usuario autenticado que realiza la operación.
   * @returns El poste actualizado.
   * @throws NotFoundException Si el poste o la ubicación relacionada no existen.
   */
  async update(id: string, dto: UpdatePoleDto, user: string): Promise<Pole> {
    const pole = await this.poleRepository.findOne({
      where: { id },
      relations: ['location'],
    });

    if (!pole) {
      throw new NotFoundException(`Poste con ID: ${id} no encontrado`);
    }

    // Captura el estado anterior
    const previousData = {
      id: pole.id,
      serialNumber: pole.serialNumber,
      heigth: pole.height,
      load: pole.load,
      ownership: pole.ownership,
      material: pole.material,
      state: pole.state,
      location: {
        id: pole.location?.id,
        address: pole.location?.address,
        description: pole.location?.description,
        zone: pole.location?.zone,
        easting: pole.location?.easting,
        northing: pole.location?.northing,
        utmZone: pole.location?.utmZone,
      },
    };

    if (dto.locationId) {
      const location = await this.locationService.findOne(dto.locationId);
      if (!location) {
        throw new NotFoundException(`Ubicación con ID: ${dto.locationId} no encontrada`);
      }
      pole.location = location;
    }

    // Aplica los cambios y guarda
    const updated = this.poleRepository.merge(pole, dto);
    const saved = await this.poleRepository.save(updated);

    // Capturar el estado posterior.
    const nextData = {
      id: saved.id,
      serialNumber: saved.serialNumber,
      heigth: saved.height,
      load: saved.load,
      ownership: saved.ownership,
      material: saved.material,
      state: saved.state,
      location: {
        id: saved.location?.id,
        address: saved.location?.address,
        description: saved.location?.description,
        zone: saved.location?.zone,
        easting: saved.location?.easting,
        northing: saved.location?.northing,
        utmZone: saved.location?.utmZone,
      },
    };

    await this.rabbitmqService.publishPoleUpdated(user, previousData, nextData);

    return saved;
  }

  /**
   * Sube fotos para un poste existente.
   * Máximo 2 fotos permitidas.
   *
   * @param poleId UUID del poste
   * @param photos Archivos de fotos a subir
   * @returns Información de las fotos subidas
   */
  async uploadPhotos(
    poleId: string,
    photos: Express.Multer.File[],
  ): Promise<{ poleId: string; photosUploaded: number; paths: string[] }> {
    // 1. Verificar que el poste existe
    const pole = await this.findOne(poleId);

    // 2. Validar que se proporcionaron archivos
    if (!photos || photos.length === 0) {
      throw new BadRequestException('Debe proporcionar al menos una foto');
    }

    // 3. Validar máximo 2 fotos
    if (photos.length > 2) {
      throw new BadRequestException('Máximo 2 fotos permitidas');
    }

    // 4. Crear/verificar directorio
    const directory = await this.fileStorageService.ensureDirectory('poles', pole.serialNumber);

    // 5. Validar máximo de fotos acumuladas
    const { fileCount } = await this.fileStorageService.getDirectoryInfo(directory);
    if (fileCount + photos.length > 2) {
      throw new BadRequestException(
        `No se pueden cargar más fotos. El poste ya tiene ${fileCount} foto(s) y se intentaron cargar ${photos.length}. Máximo permitido: 2.`,
      );
    }

    // 6. Guardar archivos
    const uploadedFiles = await this.fileStorageService.saveFiles(photos, directory);

    // 7. Actualizar photoPath en la entidad
    pole.photoPath = directory;
    await this.poleRepository.save(pole);

    return {
      poleId,
      photosUploaded: uploadedFiles.length,
      paths: uploadedFiles.map((f) => f.filename),
    };
  }

  /**
   * Obtiene la lista de fotos de un poste.
   *
   * @param poleId UUID del poste
   * @returns Lista de fotos con sus URLs
   */
  async getPhotos(
    poleId: string,
  ): Promise<{ poleId: string; photos: Array<{ filename: string; url: string }> }> {
    const pole = await this.findOne(poleId);

    if (!pole.photoPath) {
      return { poleId, photos: [] };
    }

    const files = await this.fileStorageService.listFiles(pole.photoPath);

    return {
      poleId,
      photos: files.map((filename) => ({
        filename,
        url: `/pole/foto/${pole.id}/${filename}`,
      })),
    };
  }

  /**
   * Obtiene el archivo de una foto específica.
   *
   * @param poleId UUID del poste
   * @param filename Nombre del archivo
   * @returns Buffer del archivo y su mimetype
   */
  async getPhotoFile(
    poleId: string,
    filename: string,
  ): Promise<{ file: Buffer; mimetype: string }> {
    const pole = await this.findOne(poleId);

    if (!pole.photoPath) {
      throw new NotFoundException('Este poste no tiene fotos');
    }

    const filepath = join(pole.photoPath, filename);

    try {
      const file = await this.fileStorageService.readFile(filepath);

      // Determinar mimetype basado en extensión
      const ext = filename.split('.').pop()?.toLowerCase();
      const mimetypes: Record<string, string> = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        gif: 'image/gif',
      };
      const mimetype = mimetypes[ext || ''] || 'application/octet-stream';

      return { file, mimetype };
    } catch (error) {
      throw new NotFoundException(`Foto ${filename} no encontrada`, (error as Error).message);
    }
  }

  /**
   * Elimina una foto específica de un poste.
   *
   * @param poleId UUID del poste
   * @param filename Nombre del archivo a eliminar
   * @returns Confirmación de eliminación
   */
  async deletePhoto(
    poleId: string,
    filename: string,
  ): Promise<{ poleId: string; filename: string; deleted: boolean }> {
    const pole = await this.findOne(poleId);

    if (!pole.photoPath) {
      throw new NotFoundException('Este poste no tiene fotos');
    }

    const filepath = join(pole.photoPath, filename);

    try {
      await this.fileStorageService.deleteFile(filepath);

      // Verificar si quedan archivos
      const remainingFiles = await this.fileStorageService.listFiles(pole.photoPath);

      // Si no quedan archivos, limpiar el photoPath
      if (remainingFiles.length === 0) {
        pole.photoPath = null;
        await this.poleRepository.save(pole);
      }

      return { poleId, filename, deleted: true };
    } catch (error) {
      throw new NotFoundException(`Foto ${filename} no encontrada`, (error as Error).message);
    }
  }
}
