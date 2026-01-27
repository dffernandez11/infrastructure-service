import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Pole } from './entities/pole.entity';

import { PoleService } from './pole.service';
import { PoleController } from './pole.controller';

import { AuthModule } from '../../../auth/auth.module';
import { LocationModule } from '../location/location.module';
import { RabbitmqModule } from '../../../rabbitmq/rabbitmq.module';
import { FileStorageService } from '../shared/services/file-storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Pole]),
    forwardRef(() => AuthModule),
    forwardRef(() => LocationModule),
    forwardRef(() => RabbitmqModule),
  ],
  controllers: [PoleController],
  providers: [PoleService, FileStorageService],
  exports: [PoleService],
})
export class PoleModule {}
