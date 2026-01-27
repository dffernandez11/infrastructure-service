import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PoleService } from '../pole/pole.service';
import { OperatorService } from '../operator/operator.service';
import { PoleSupport } from './entities/pole-support.entity';

import { CreatePoleSupportDto } from './dto/create-pole-support.dto';
import { SupportSummaryDto } from '../shared/dto/support-summary.dto';

import { RabbitMQService } from '../../../rabbitmq/rabbitmq.service';

@Injectable()
export class PoleSupportService {
  constructor(
    private readonly rabbitmqService: RabbitMQService,

    @InjectRepository(PoleSupport)
    private readonly poleSupportRepo: Repository<PoleSupport>,

    private readonly operatorService: OperatorService,
    private readonly poleService: PoleService,
  ) {}

  /**
   * Crea un registro de un apoyo para un poste específico.
   * El poste se identifica por número serial y el operador por nombre + tipo de servicio.
   * @param dto Datos a obtener del poste y del operador
   * @param user Usuario que emite el evento
   * @returns Información del nuevo apoyo
   */
  async create(dto: CreatePoleSupportDto, user: string): Promise<PoleSupport> {
    const pole = await this.poleService.findBySerialNumber(dto.serialNumber);
    const operator = await this.operatorService.findByNameAndService(
      dto.operatorName,
      dto.serviceType,
    );

    // Verificar si ya existe un registro para esta combinación
    const existing = await this.poleSupportRepo.findOneBy({
      pole: { id: pole.id },
      operator: { id: operator.id },
      installationDate: new Date(dto.installationDate),
    });

    if (existing) {
      existing.supportCount = dto.supportCount;
      return await this.poleSupportRepo.save(existing);
    }

    const newSupport = this.poleSupportRepo.create({
      ...dto,
      operator,
      pole,
    });
    const saved = await this.poleSupportRepo.save(newSupport);

    // Generar evento
    const supportData = {
      poleEntity: {
        type: 'POSTE',
        serialNumber: saved.pole.serialNumber,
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
    await this.rabbitmqService.publishSupportCreated(user, 'APOYOS-POSTES', supportData);

    return saved;
  }

  async findAllByPole(poleId: string): Promise<PoleSupport[]> {
    return this.poleSupportRepo.find({
      where: { pole: { id: poleId } },
      relations: ['operator'],
      order: { installationDate: 'DESC' },
    });
  }

  async findSupportByPole(poleId: string): Promise<SupportSummaryDto[]> {
    const supports = await this.poleSupportRepo
      .createQueryBuilder('ps')
      .innerJoin('ps.operator', 'operator')
      .innerJoin('ps.pole', 'pole')
      .select([
        'operator.operador AS operator',
        'operator.tipo_servicio AS serviceType',
        'ps.apoyos AS supportCount',
        'ps.fecha_instalacion AS installationDate',
      ])
      .where('pole.id = :poleId', { poleId })
      .orderBy('ps.fecha_instalacion', 'DESC')
      .getRawMany<SupportSummaryDto>();

    if (!supports.length) {
      throw new NotFoundException(`No se encontraron apoyos para el poste con ID: ${poleId}`);
    }

    return supports;
  }
}
