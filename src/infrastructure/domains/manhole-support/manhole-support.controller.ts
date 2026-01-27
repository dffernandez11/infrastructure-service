import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../../../auth/guard/jwt-auth.guard';
import { JwtWhitelistGuard } from '../../../auth/guard/jwt-whitelist.guard';
import { JwtPayload } from '../../../auth/interfaces/jwt-payload.interface';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator';

import { ManholeSupportService } from './manhole-support.service';

import { ManholeSupport } from './entities/manhole-support.entity';

import { CreateManholeSupportDto } from './dto/create-manhole-support.dto';
import { SupportSummaryDto } from '../shared/dto/support-summary.dto';

@ApiTags('Apoyos-Recamaras')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
@Controller('manhole-supports')
export class ManholeSupportController {
  constructor(private readonly manholeSupportService: ManholeSupportService) {}

  @Post()
  @ApiOperation({
    summary: 'Assign supports to a manhole',
    description:
      'Registra un nuevo apoyo para una determinada recámara, utilizando el número de serie de la recámara y la información del operador.',
  })
  @ApiBody({
    description: 'Datos necesarios para registrar un apoyo a una recámara',
    type: CreateManholeSupportDto,
    examples: {
      ejemplo: {
        summary: 'Ejemplo válido de asignación de apoyo',
        value: {
          serialNumber: 'EM6532498713-23',
          operatorName: 'Emtel',
          serviceType: 'Internet Satelital',
          supportCount: 2,
          installationDate: '2025-02-25',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Support registered successfully',
    type: ManholeSupport,
  })
  @ApiResponse({
    status: 400,
    description:
      'Error de validación o datos no encontrados. Verifica el número serial de la recámara o el operador.',
  })
  async create(
    @Body() dto: CreateManholeSupportDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ManholeSupport> {
    return this.manholeSupportService.create(dto, user.username);
  }

  @Get('manhole/:manholeId')
  @ApiOperation({ summary: 'List all supports assigned to a manhole' })
  @ApiParam({ name: 'manholeId', description: 'Manhole ID' })
  @ApiResponse({ status: 200, type: ManholeSupport })
  async findAllByManhole(@Param('manholeId') manholeId: string): Promise<ManholeSupport[]> {
    return this.manholeSupportService.findAllByManhole(manholeId);
  }

  @Get(':id/supports')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List supports installed on a specific manhole' })
  @ApiParam({ name: 'id', description: 'Manhole ID (UUID)' })
  @ApiResponse({
    status: 200,
    description: 'List of supports installed on the manhole',
    type: [SupportSummaryDto],
  })
  @ApiResponse({ status: 404, description: 'No supports found for this manhole' })
  async findSupportsByManhole(@Param('id') manholeId: string): Promise<SupportSummaryDto[]> {
    return this.manholeSupportService.findSupportByManhole(manholeId);
  }
}
