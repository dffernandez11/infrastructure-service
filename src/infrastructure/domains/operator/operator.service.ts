import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import { Operator } from './entities/operator.entity';
import { CreateOperatorDto } from './dto/create-operator.dto';

/**
 * Servicio encargado de gestionar las operaciones CRUD de Operadores.
 */
@Injectable()
export class OperatorService {
  constructor(
    @InjectRepository(Operator)
    private readonly operatorRepository: Repository<Operator>,
  ) {}

  /**
   * Crea un nuevo operador o retorna el existente si ya está registrado
   * por nombre de operador y tipo de servicio.
   *
   * @param dto Objeto con los datos nuevos del operador.
   * @returns Datos del operador almacenado en la base de datos.
   */
  async create(dto: CreateOperatorDto): Promise<Operator> {
    const existing = await this.operatorRepository.findOneBy({
      operatorName: dto.operatorName,
      serviceType: dto.serviceType,
    } as FindOptionsWhere<Operator>);

    if (existing) {
      return existing;
    }

    const newOperator = this.operatorRepository.create(dto);
    return await this.operatorRepository.save(newOperator);
  }

  /**
   * Obtiene todos los operadores registrados en el sistema.
   * @returns Lista de operadores.
   */
  async findAll(): Promise<Operator[]> {
    return await this.operatorRepository.find();
  }

  /**
   * Obtiene un operador por su ID.
   *
   * @param id UUID del operador.
   * @returns El operador encontrado.
   * @throws NotFoundException Si el operador no existe.
   */
  async findOne(id: string): Promise<Operator> {
    const operator = await this.operatorRepository.findOneBy({ id });
    if (!operator) {
      throw new NotFoundException(`Operador con ID ${id} no encontrado`);
    }

    return operator;
  }

  /**
   * Busca un operador por nombre y tipo de servicio.
   *
   * @param operatorName Nombre del operador.
   * @param serviceType Tipo de servicio asociado.
   * @returns El operador encontrado.
   * @throws NotFoundException Si el operador + servicio no existe.
   */
  async findByNameAndService(operatorName: string, serviceType: string): Promise<Operator> {
    const operator = await this.operatorRepository.findOneBy({
      operatorName,
      serviceType,
    });

    if (!operator) {
      throw new NotFoundException(
        `El operador ${operatorName} con servicio ${serviceType} no fue encontrado.`,
      );
    }

    return operator;
  }
}
