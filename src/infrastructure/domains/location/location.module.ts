import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Location } from './entities/location.entity';

import { LocationService } from './location.service';
import { LocationController } from './location.controller';

import { AuthModule } from '../../../auth/auth.module';
import { RabbitmqModule } from '../../../rabbitmq/rabbitmq.module';

@Module({
  imports: [TypeOrmModule.forFeature([Location]), forwardRef(() => AuthModule), RabbitmqModule],
  controllers: [LocationController],
  providers: [LocationService],
  exports: [LocationService],
})
export class LocationModule {}
