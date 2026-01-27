import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { join } from 'path';

import { Manhole } from './entities/manhole.entity';

import { CreateManholeDto } from './dto/create-manhole.dto';
import { UpdateManholeDto } from './dto/update-manhole.dto';
import { FilterManholeDto } from './dto/filter-manhole.dto';

import { PaginatedResponseDto } from '../shared/dto/paginated-response.dto';
import { FileStorageService } from '../shared/services/file-storage.service';

import { LocationService } from '../location/location.service';
import { RabbitMQService } from '../../../rabbitmq/rabbitmq.service';

/**
 * Servicio encargado de gestionar las operaciones CRUD de Recámaras.
 * Emite eventos de auditoría pata inserciones y actializaciones.
 */
@Injectable()
export class ManholeService {
  constructor(
    private readonly rabbitmqService: RabbitMQService,

    @InjectRepository(Manhole)
    private readonly manholeRepository: Repository<Manhole>,

    private readonly locationService: LocationService,
    private readonly fileStorageService: FileStorageService,
  ) {}

  /**
   * Busca una recámara por su número serial.
   *
   * @param serialNumber Número serial de la recámara.
   * @returns La recámara encontrada.
   * @throws NotFoundException Si la recámara no existe.
   */
  async findBySerialNumber(serialNumber: string): Promise<Manhole> {
    const manhole = await this.manholeRepository.findOneBy({ serialNumber });
    if (!manhole) {
      throw new NotFoundException(`Recámara con número serial ${serialNumber} no encontrada`);
    }
    return manhole;
  }

  /**
   * Busca una recámara por su ID o Número Serial.
   *
   * @param term UUID o Número Serial de la recámara.
   * @returns La recámara encontrada con su ubicación.
   * @throws NotFoundException Si la recámara no existe.
   */
  async findOne(term: string): Promise<Manhole> {
    let manhole: Manhole | null;

    if (isUUID(term)) {
      manhole = await this.manholeRepository.findOne({
        where: { id: term },
        relations: ['location'],
      });
    } else {
      manhole = await this.manholeRepository.findOne({
        where: { serialNumber: term },
        relations: ['location'],
      });
    }

    if (!manhole) {
      throw new NotFoundException(`Recamara con termino '${term}' no encontrada`);
    }

    return manhole;
  }

  /**
   * Obtiene todas las recámaras con paginación y filtros opcionales.
   *
   * @param filters Filtros y parámetros de paginación
   * @returns Respuesta paginada con recámaras y metadatos
   */
  async findAll(filters: FilterManholeDto): Promise<PaginatedResponseDto<Manhole>> {
    const { page = 1, limit = 10, ...filterParams } = filters;

    // Crear query builder
    const queryBuilder = this.manholeRepository
      .createQueryBuilder('manhole')
      .leftJoinAndSelect('manhole.location', 'location');

    // Aplicar filtros dinámicamente
    if (filterParams.serialNumber) {
      queryBuilder.andWhere('manhole.serialNumber ILIKE :serialNumber', {
        serialNumber: `%${filterParams.serialNumber}%`,
      });
    }

    if (filterParams.material) {
      queryBuilder.andWhere('manhole.material = :material', {
        material: filterParams.material,
      });
    }

    if (filterParams.ownership) {
      queryBuilder.andWhere('manhole.ownership = :ownership', {
        ownership: filterParams.ownership,
      });
    }

    if (filterParams.state) {
      queryBuilder.andWhere('manhole.state = :state', {
        state: filterParams.state,
      });
    }

    if (filterParams.manholeZone) {
      queryBuilder.andWhere('manhole.manholeZone = :manholeZone', {
        manholeZone: filterParams.manholeZone,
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

    if (filterParams.minLength !== undefined) {
      queryBuilder.andWhere('manhole.length >= :minLength', {
        minLength: filterParams.minLength,
      });
    }

    if (filterParams.maxLength !== undefined) {
      queryBuilder.andWhere('manhole.length <= :maxLength', {
        maxLength: filterParams.maxLength,
      });
    }

    if (filterParams.minWidth !== undefined) {
      queryBuilder.andWhere('manhole.width >= :minWidth', {
        minWidth: filterParams.minWidth,
      });
    }

    if (filterParams.maxWidth !== undefined) {
      queryBuilder.andWhere('manhole.width <= :maxWidth', {
        maxWidth: filterParams.maxWidth,
      });
    }

    if (filterParams.minDiameter !== undefined) {
      queryBuilder.andWhere('manhole.diameter >= :minDiameter', {
        minDiameter: filterParams.minDiameter,
      });
    }

    if (filterParams.maxDiameter !== undefined) {
      queryBuilder.andWhere('manhole.diameter <= :maxDiameter', {
        maxDiameter: filterParams.maxDiameter,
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
   * Crea una nueva recámara asocioada a una ubicación existente.
   * Genera un evento de auditoría al registrar correctamente.
   *
   * @param dto Objeto con los datos de la nueva recámara.
   * @param user Usuario autenticado que realiza la operación.
   * @returns Datos de la recámara almacenada en la base de datos.
   * @throws BadRequestException Si la ubicación proporcionada no existe.
   */
  async create(dto: CreateManholeDto, user: string): Promise<Manhole> {
    const location = await this.locationService.findOne(dto.locationId);
    if (!location) {
      throw new BadRequestException(`Ubicación con ID ${dto.locationId} no encontrada`);
    }

    const manhole = this.manholeRepository.create({
      ...dto,
      location,
    });

    const saved = await this.manholeRepository.save(manhole);

    // Capturar el estado
    const newData = {
      id: saved.id,
      serialNumber: saved.serialNumber,
      heigth: saved.length,
      width: saved.width,
      diameter: saved.diameter,
      ownership: saved.ownership,
      manholeZone: saved.manholeZone,
      material: saved.material,
      state: saved.state,
      location: {
        id: saved.location.id,
        address: saved.location.address,
        description: saved.location.description,
        zone: saved.location.zone,
        easting: saved.location.easting,
        northing: saved.location.northing,
        utmZone: saved.location.utmZone,
      },
    };

    await this.rabbitmqService.publishManholeCreated(user, newData);

    return saved;
  }

  /**
   * Actualiza una recámara existente.
   * Genera un evento de auditoría registrando el estado anterior y el nuevo.
   *
   * @param id UUID del poste a actualizar.
   * @param dto Objeto con los datos nuevos de la recámara.
   * @param user Usuario autenticado que realiza la operación.
   * @returns La recámara actualizada.
   * @throws NotFoundException Si la recámara o ubicación relacionada no existen.
   */
  async update(id: string, dto: UpdateManholeDto, user: string): Promise<Manhole> {
    const manhole = await this.manholeRepository.findOne({
      where: { id },
      relations: ['location'],
    });

    if (!manhole) {
      throw new NotFoundException(`Recamara con ID: ${id} no encontrada`);
    }

    // Capturar el estado anterior
    const previousData = {
      id: manhole.id,
      serialNumber: manhole.serialNumber,
      heigth: manhole.length,
      width: manhole.width,
      diameter: manhole.diameter,
      ownership: manhole.ownership,
      manholeZone: manhole.manholeZone,
      material: manhole.material,
      state: manhole.state,
      location: {
        id: manhole.location?.id,
        address: manhole.location?.address,
        description: manhole.location?.description,
        zone: manhole.location?.zone,
        easting: manhole.location?.easting,
        northing: manhole.location?.northing,
        utmZone: manhole.location?.utmZone,
      },
    };

    if (dto.locationId) {
      const location = await this.locationService.findOne(dto.locationId);
      if (!location) {
        throw new NotFoundException(`Ubicación con ID: ${dto.locationId} no encontrada`);
      }
      manhole.location = location;
    }

    // Aplicar los cambios y guardar
    const updated = this.manholeRepository.merge(manhole, dto);
    const saved = await this.manholeRepository.save(updated);

    // Capturar el estado posterior
    const nextData = {
      id: saved.id,
      serialNumber: saved.serialNumber,
      heigth: saved.length,
      width: saved.width,
      diameter: saved.diameter,
      ownership: saved.ownership,
      manholeZone: saved.manholeZone,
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

    await this.rabbitmqService.publishManholeUpdated(user, previousData, nextData);

    return saved;
  }

  /**
   * Sube fotos para una recámara existente.
   * Máximo 2 fotos permitidas.
   *
   * @param manholeId UUID de la recámara
   * @param photos Archivos de fotos a subir
   * @returns Información de las fotos subidas
   */
  async uploadPhotos(
    manholeId: string,
    photos: Express.Multer.File[],
  ): Promise<{ manholeId: string; photosUploaded: number; paths: string[] }> {
    // 1. Verificar que la recámara existe
    const manhole = await this.findOne(manholeId);

    // 2. Validar que se proporcionaron archivos
    if (!photos || photos.length === 0) {
      throw new BadRequestException('Debe proporcionar al menos una foto');
    }

    // 3. Validar máximo 2 fotos
    if (photos.length > 2) {
      throw new BadRequestException('Máximo 2 fotos permitidas');
    }

    // 4. Crear/verificar directorio
    const directory = await this.fileStorageService.ensureDirectory(
      'manholes',
      manhole.serialNumber,
    );

    // 5. Validar máximo de fotos acumuladas
    const { fileCount } = await this.fileStorageService.getDirectoryInfo(directory);
    if (fileCount + photos.length > 2) {
      throw new BadRequestException(
        `No se pueden cargar más fotos. La recámara ya tiene ${fileCount} foto(s) y se intentaron cargar ${photos.length}. Máximo permitido: 2.`,
      );
    }

    // 6. Guardar archivos
    const uploadedFiles = await this.fileStorageService.saveFiles(photos, directory);

    // 7. Actualizar photoPath en la entidad
    manhole.photoPath = directory;
    await this.manholeRepository.save(manhole);

    return {
      manholeId,
      photosUploaded: uploadedFiles.length,
      paths: uploadedFiles.map((f) => f.filename),
    };
  }

  /**
   * Obtiene la lista de fotos de una recámara.
   *
   * @param manholeId UUID de la recámara
   * @returns Lista de fotos con sus URLs
   */
  async getPhotos(
    manholeId: string,
  ): Promise<{ manholeId: string; photos: Array<{ filename: string; url: string }> }> {
    const manhole = await this.findOne(manholeId);

    if (!manhole.photoPath) {
      return { manholeId, photos: [] };
    }

    const files = await this.fileStorageService.listFiles(manhole.photoPath);

    return {
      manholeId,
      photos: files.map((filename) => ({
        filename,
        url: `/manhole/foto/${manhole.id}/${filename}`,
      })),
    };
  }

  /**
   * Obtiene el archivo de una foto específica.
   *
   * @param manholeId UUID de la recámara
   * @param filename Nombre del archivo
   * @returns Buffer del archivo y su mimetype
   */
  async getPhotoFile(
    manholeId: string,
    filename: string,
  ): Promise<{ file: Buffer; mimetype: string }> {
    const manhole = await this.findOne(manholeId);

    if (!manhole.photoPath) {
      throw new NotFoundException('Esta recámara no tiene fotos');
    }

    const filepath = join(manhole.photoPath, filename);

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
   * Elimina una foto específica de una recámara.
   *
   * @param manholeId UUID de la recámara
   * @param filename Nombre del archivo a eliminar
   * @returns Confirmación de eliminación
   */
  async deletePhoto(
    manholeId: string,
    filename: string,
  ): Promise<{ manholeId: string; filename: string; deleted: boolean }> {
    const manhole = await this.findOne(manholeId);

    if (!manhole.photoPath) {
      throw new NotFoundException('Esta recámara no tiene fotos');
    }

    const filepath = join(manhole.photoPath, filename);

    try {
      await this.fileStorageService.deleteFile(filepath);

      // Verificar si quedan archivos
      const remainingFiles = await this.fileStorageService.listFiles(manhole.photoPath);

      // Si no quedan archivos, limpiar el photoPath
      if (remainingFiles.length === 0) {
        manhole.photoPath = null;
        await this.manholeRepository.save(manhole);
      }

      return { manholeId, filename, deleted: true };
    } catch (error) {
      throw new NotFoundException(`Foto ${filename} no encontrada`, (error as Error).message);
    }
  }
}
