import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { JwtAuthGuard } from '../../../auth/guard/jwt-auth.guard';
import { JwtWhitelistGuard } from '../../../auth/guard/jwt-whitelist.guard';
import { JwtPayload } from '../../../auth/interfaces/jwt-payload.interface';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator';

import { ManholeService } from './manhole.service';

import { Manhole } from './entities/manhole.entity';

import { CreateManholeDto } from './dto/create-manhole.dto';
import { UpdateManholeDto } from './dto/update-manhole.dto';
import { FilterManholeDto } from './dto/filter-manhole.dto';

import { PaginatedResponseDto } from '../shared/dto/paginated-response.dto';

@ApiTags('Recamaras')
@ApiBearerAuth()
@Controller('manhole')
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
export class ManholeController {
  constructor(private readonly manholeService: ManholeService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new manhole' })
  @ApiResponse({ status: 201, type: Manhole })
  async create(@Body() dto: CreateManholeDto, @CurrentUser() user: JwtPayload): Promise<Manhole> {
    return this.manholeService.create(dto, user.username);
  }

  @Get()
  @ApiOperation({
    summary: 'List all manholes with pagination and filters',
    description: 'Get a paginated list of manholes with optional filters',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of manholes',
    schema: {
      type: 'object',
      properties: {
        data: { type: 'array', items: { $ref: '#/components/schemas/Manhole' } },
        meta: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            total: { type: 'number', example: 100 },
            totalPages: { type: 'number', example: 10 },
          },
        },
      },
    },
  })
  async findAll(@Query() filters: FilterManholeDto): Promise<PaginatedResponseDto<Manhole>> {
    return this.manholeService.findAll(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find manhole by ID' })
  @ApiParam({ name: 'id', description: 'Manhole UUID' })
  @ApiResponse({ status: 200, type: Manhole })
  async findOne(@Param('id') id: string): Promise<Manhole> {
    return this.manholeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a manhole' })
  @ApiParam({ name: 'id', description: 'Manhole UUID' })
  @ApiResponse({ status: 200, description: 'Manhole updated', type: Manhole })
  @ApiResponse({ status: 404, description: 'Manhole or location not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateManholeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Manhole> {
    return this.manholeService.update(id, dto, user.username);
  }

  @Post(':id/photos')
  @UseInterceptors(
    FilesInterceptor('photos', 2, {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB per file
      },
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return callback(new Error('Only images are allowed (JPG, PNG, GIF)'), false);
        }
        callback(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload photos for an existing manhole',
    description: 'Upload up to 2 photos for a manhole.',
  })
  @ApiParam({ name: 'id', description: 'Manhole UUID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          description: 'Manhole UUID',
        },
        photos: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          maxItems: 2,
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Photos uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid files or limit exceeded' })
  async uploadPhotos(@Param('id') id: string, @UploadedFiles() photos: Express.Multer.File[]) {
    return this.manholeService.uploadPhotos(id, photos);
  }

  @Get(':id/photos')
  @ApiOperation({ summary: 'List manhole photos' })
  @ApiParam({ name: 'id', description: 'Manhole UUID' })
  @ApiResponse({ status: 200, description: 'List of manhole photos' })
  async getPhotos(@Param('id') id: string) {
    return this.manholeService.getPhotos(id);
  }

  @Get(':id/photos/:filename')
  @ApiOperation({ summary: 'Get a specific manhole photo' })
  @ApiParam({ name: 'id', description: 'Manhole UUID or Serial Number' })
  @ApiParam({ name: 'filename', description: 'Photo filename' })
  @ApiResponse({ status: 200, description: 'Image file' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async getPhoto(
    @Param('id') id: string,
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { file, mimetype } = await this.manholeService.getPhotoFile(id, filename);

    res.set({
      'Content-Type': mimetype,
      'Content-Disposition': `inline; filename="${filename}"`,
    });

    return new StreamableFile(file);
  }

  @Delete(':id/photos/:filename')
  @ApiOperation({ summary: 'Delete a specific manhole photo' })
  @ApiParam({ name: 'id', description: 'Manhole UUID or Serial Number' })
  @ApiParam({ name: 'filename', description: 'Filename to delete' })
  @ApiResponse({ status: 200, description: 'Photo deleted successfully' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async deletePhoto(@Param('id') id: string, @Param('filename') filename: string) {
    return this.manholeService.deletePhoto(id, filename);
  }
}
