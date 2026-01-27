import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ManholeSupport } from './entities/manhole-support.entity';
import { OperatorService } from '../operator/operator.service';
import { ManholeService } from '../manhole/manhole.service';

import { CreateManholeSupportDto } from './dto/create-manhole-support.dto';
import { SupportSummaryDto } from '../shared/dto/support-summary.dto';

import { RabbitMQService } from '../../../rabbitmq/rabbitmq.service';

@Injectable()
export class ManholeSupportService {
  constructor(
    private readonly rabbitmqService: RabbitMQService,

    @InjectRepository(ManholeSupport)
    private readonly manholeSupportRepo: Repository<ManholeSupport>,

    private readonly operatorService: OperatorService,
    private readonly manholeService: ManholeService,
  ) {}

  async create(dto: CreateManholeSupportDto, user: string): Promise<ManholeSupport> {
    const manhole = await this.manholeService.findBySerialNumber(dto.serialNumber);
    const operator = await this.operatorService.findByNameAndService(
      dto.operatorName,
      dto.serviceType,
    );

    // Verificar si ya existe un registro para esta combinación
    const existing = await this.manholeSupportRepo.findOneBy({
      manhole: { id: manhole.id },
      operator: { id: operator.id },
      installationDate: new Date(dto.installationDate),
    });

    if (existing) {
      existing.supportCount = dto.supportCount;
      return await this.manholeSupportRepo.save(existing);
    }

    const newSupport = this.manholeSupportRepo.create({
      ...dto,
      operator,
      manhole,
    });
    const saved = await this.manholeSupportRepo.save(newSupport);

    // Capturar relaciones
    const eventData = {
      manholeEntity: {
        type: 'RECAMARA',
        serialNumber: saved.manhole.serialNumber,
      },
      operatorEntity: {
        type: 'OPERADOR',
        Operator: saved.operator.operatorName,
        ServiceType: saved.operator.serviceType,
      },
      SupportsCount: saved.supportCount,
      InstallationDate: saved.installationDate,
    };

    // Publicar evento a RabbitMQ
    await this.rabbitmqService.publishSupportCreated(user, 'APOYOS-RECAMARAS', eventData);

    return saved;
  }

  async findAllByManhole(manholeId: string): Promise<ManholeSupport[]> {
    return this.manholeSupportRepo.find({
      where: { manhole: { id: manholeId } },
      relations: ['operator'],
      order: { installationDate: 'DESC' },
    });
  }

  async findSupportByManhole(manholeId: string): Promise<SupportSummaryDto[]> {
    const supports = await this.manholeSupportRepo
      .createQueryBuilder('ps')
      .innerJoin('ps.operator', 'operator')
      .innerJoin('ps.manhole', 'manhole')
      .select([
        'operator.operador AS operator',
        'operator.tipo_servicio as serviceType',
        'ps.apoyos AS supportCount',
        'ps.fecha_instalacion AS installationDate',
      ])
      .where('manhole.id = :manholeId', { manholeId })
      .orderBy('ps.fecha_instalacion', 'DESC')
      .getRawMany<SupportSummaryDto>();

    if (!supports.length) {
      throw new NotFoundException(`No se encontraron apoyos para la recmara con ID: ${manholeId}`);
    }

    return supports;
  }
}
