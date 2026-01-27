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

import { PoleSupportService } from './pole-support.service';

import { PoleSupport } from './entities/pole-support.entity';

import { CreatePoleSupportDto } from './dto/create-pole-support.dto';
import { SupportSummaryDto } from '../shared/dto/support-summary.dto';

@ApiTags('Apoyos-Postes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
@Controller('pole-supports')
export class PoleSupportController {
  constructor(private readonly poleSupportService: PoleSupportService) {}

  @Post()
  @ApiOperation({
    summary: 'Assign supports to a pole',
    description:
      'Registra un nuevo apoyo para un determinado poste, utilizando el número de serie del poste y la información del operador.',
  })
  @ApiBody({
    description: 'Datos necesarios para registrar un apoyo a un poste',
    type: CreatePoleSupportDto,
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
  @ApiResponse({ status: 201, description: 'Support registered successfully', type: PoleSupport })
  @ApiResponse({
    status: 400,
    description:
      'Error de validación o datos no encontrados. Verifica el número serial del poste o el operador.',
  })
  async create(
    @Body() dto: CreatePoleSupportDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<PoleSupport> {
    return this.poleSupportService.create(dto, user.username);
  }

  @Get('pole/:poleId')
  @ApiOperation({ summary: 'List all supports assigned to a pole' })
  @ApiParam({ name: 'poleId', description: 'Pole ID' })
  @ApiResponse({ status: 200, type: PoleSupport })
  async findAllByPole(@Param('poleId') poleId: string): Promise<PoleSupport[]> {
    return this.poleSupportService.findAllByPole(poleId);
  }

  @Get(':id/supports')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List supports installed on a specific pole' })
  @ApiParam({ name: 'id', description: 'Pole ID (UUID)' })
  @ApiResponse({
    status: 200,
    description: 'List of supports installed on the pole',
    type: [SupportSummaryDto],
  })
  @ApiResponse({ status: 404, description: 'No supports found for this pole' })
  async findSupportsByPole(@Param('id') poleId: string): Promise<SupportSummaryDto[]> {
    return this.poleSupportService.findSupportByPole(poleId);
  }
}
