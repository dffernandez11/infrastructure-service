import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../../../auth/guard/jwt-auth.guard';
import { JwtWhitelistGuard } from '../../../auth/guard/jwt-whitelist.guard';
import { JwtPayload } from '../../../auth/interfaces/jwt-payload.interface';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator';

import { Location } from './entities/location.entity';

import { LocationService } from './location.service';

import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@ApiTags('Ubicaciones')
@ApiBearerAuth()
@Controller('location')
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva ubicación' })
  @ApiResponse({ status: 201, description: 'Ubicación creada', type: Location })
  async create(@Body() dto: CreateLocationDto): Promise<Location> {
    return this.locationService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar ubicación por ID' })
  @ApiParam({ name: 'id', description: 'UUID de la ubicación' })
  @ApiResponse({ status: 200, description: 'Ubicación encontrada', type: Location })
  @ApiResponse({ status: 404, description: 'Ubicación no encontrada' })
  async findOne(@Param('id') id: string): Promise<Location> {
    return this.locationService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar ubicación' })
  @ApiParam({ name: 'id', description: 'UUID de la ubicación' })
  @ApiResponse({ status: 200, description: 'Ubicación actualizada', type: Location })
  @ApiResponse({ status: 404, description: 'Ubicación no encontrada' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateLocationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Location> {
    return this.locationService.update(id, dto, user.username);
  }
}
