import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PoleSupport } from './entities/pole-support.entity';

import { PoleSupportService } from './pole-support.service';
import { PoleSupportController } from './pole-support.controller';

import { AuthModule } from '../../../auth/auth.module';
import { PoleModule } from '../pole/pole.module';
import { OperatorModule } from '../operator/operator.module';
import { RabbitmqModule } from '../../../rabbitmq/rabbitmq.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PoleSupport]),
    forwardRef(() => AuthModule),
    forwardRef(() => PoleModule),
    forwardRef(() => OperatorModule),
    forwardRef(() => RabbitmqModule),
  ],
  controllers: [PoleSupportController],
  providers: [PoleSupportService],
  exports: [PoleSupportService],
})
export class PoleSupportModule {}
