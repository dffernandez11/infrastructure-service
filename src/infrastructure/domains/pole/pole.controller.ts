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

import { PoleService } from './pole.service';

import { Pole } from './entities/pole.entity';

import { CreatePoleDto } from './dto/create-pole.dto';
import { UpdatePoleDto } from './dto/update-pole.dto';
import { FilterPoleDto } from './dto/filter-pole.dto';

import { PaginatedResponseDto } from '../shared/dto/paginated-response.dto';

@ApiTags('Postes')
@ApiBearerAuth()
@Controller('pole')
@UseGuards(JwtAuthGuard, JwtWhitelistGuard)
export class PoleController {
  constructor(private readonly poleService: PoleService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new pole' })
  @ApiResponse({ status: 201, type: Pole })
  async create(@Body() dto: CreatePoleDto, @CurrentUser() user: JwtPayload): Promise<Pole> {
    return this.poleService.create(dto, user.username);
  }

  @Get()
  @ApiOperation({
    summary: 'List all poles with pagination and filters',
    description: 'Get a paginated list of poles with optional filters',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of poles',
    schema: {
      type: 'object',
      properties: {
        data: { type: 'array', items: { $ref: '#/components/schemas/Pole' } },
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
  async findAll(@Query() filters: FilterPoleDto): Promise<PaginatedResponseDto<Pole>> {
    return this.poleService.findAll(filters);
  }

  @Get(':term')
  @ApiOperation({ summary: 'Find pole by ID or Serial' })
  @ApiParam({ name: 'term', description: 'UUID or Serial Number of the pole' })
  @ApiResponse({ status: 200, type: Pole })
  async findOne(@Param('term') term: string): Promise<Pole> {
    return this.poleService.findOne(term);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a pole' })
  @ApiParam({ name: 'id', description: 'Pole UUID' })
  @ApiResponse({ status: 200, description: 'Pole updated', type: Pole })
  @ApiResponse({ status: 404, description: 'Pole or location not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePoleDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Pole> {
    return this.poleService.update(id, dto, user.username);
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
    summary: 'Upload photos for an existing pole',
    description: 'Upload up to 2 photos for a pole.',
  })
  @ApiParam({ name: 'id', description: 'Pole UUID or Serial Number' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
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
    return this.poleService.uploadPhotos(id, photos);
  }

  @Get(':id/photos')
  @ApiOperation({ summary: 'List pole photos' })
  @ApiParam({ name: 'id', description: 'Pole UUID or Serial Number' })
  @ApiResponse({ status: 200, description: 'List of pole photos' })
  async getPhotos(@Param('id') id: string) {
    return this.poleService.getPhotos(id);
  }

  @Get(':id/photos/:filename')
  @ApiOperation({ summary: 'Get a specific pole photo' })
  @ApiParam({ name: 'id', description: 'Pole UUID or Serial Number' })
  @ApiParam({ name: 'filename', description: 'Photo filename' })
  @ApiResponse({ status: 200, description: 'Image file' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async getPhoto(
    @Param('id') id: string,
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { file, mimetype } = await this.poleService.getPhotoFile(id, filename);

    res.set({
      'Content-Type': mimetype,
      'Content-Disposition': `inline; filename="${filename}"`,
    });

    return new StreamableFile(file);
  }

  @Delete(':id/photos/:filename')
  @ApiOperation({ summary: 'Delete a specific pole photo' })
  @ApiParam({ name: 'id', description: 'Pole UUID or Serial Number' })
  @ApiParam({ name: 'filename', description: 'Filename to delete' })
  @ApiResponse({ status: 200, description: 'Photo deleted successfully' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async deletePhoto(@Param('id') id: string, @Param('filename') filename: string) {
    return this.poleService.deletePhoto(id, filename);
  }
}
