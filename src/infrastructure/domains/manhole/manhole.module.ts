import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Manhole } from './entities/manhole.entity';

import { ManholeService } from './manhole.service';
import { ManholeController } from './manhole.controller';

import { AuthModule } from '../../../auth/auth.module';
import { LocationModule } from '../location/location.module';
import { RabbitmqModule } from '../../../rabbitmq/rabbitmq.module';
import { FileStorageService } from '../shared/services/file-storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Manhole]),
    forwardRef(() => AuthModule),
    forwardRef(() => LocationModule),
    forwardRef(() => RabbitmqModule),
  ],
  controllers: [ManholeController],
  providers: [ManholeService, FileStorageService],
  exports: [ManholeService],
})
export class ManholeModule {}
