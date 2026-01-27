import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../../../auth/guard/jwt-auth.guard';
import { JwtWhitelistGuard } from '../../../auth/guard/jwt-whitelist.guard';

import { OperatorService } from './operator.service';

import { Operator } from './entities/operator.entity';

import { CreateOperatorDto } from './dto/create-operator.dto';

@ApiTags('Operadores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
@Controller('operator')
export class OperatorController {
  constructor(private readonly operatorService: OperatorService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo operador' })
  @ApiResponse({ status: 201, type: Operator })
  async create(@Body() dto: CreateOperatorDto): Promise<Operator> {
    return this.operatorService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los operadores' })
  @ApiResponse({ status: 200, type: [Operator] })
  async findAll(): Promise<Operator[]> {
    return this.operatorService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar operador por ID' })
  @ApiParam({ name: 'id', description: 'UUID del operador' })
  @ApiResponse({ status: 200, type: Operator })
  async findOne(@Param('id') id: string): Promise<Operator> {
    return this.operatorService.findOne(id);
  }

  /*
  @Get('/search/opeator-and-service')
  @ApiOperation({ summary: 'Buscar operador por nombre y tipo de servicio' })
  @ApiParam({ name: 'operatorName', description: 'Nombre del operador' })
  @ApiParam({ name: 'serviceType', description: 'Tipo/Nombre del servicio' })
  @ApiResponse({ status: 200, type: Operator })
  async findNameAndService(
    @Param('operatorName') operator: string,
    @Param('serviceType') service: string,
  ): Promise<Operator> {
    return this.operatorService.findNameAndService(operator, service);
  }*/
}
