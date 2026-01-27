import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ManholeSupport } from './entities/manhole-support.entity';

import { ManholeSupportService } from './manhole-support.service';
import { ManholeSupportController } from './manhole-support.controller';

import { AuthModule } from '../../../auth/auth.module';
import { ManholeModule } from '../manhole/manhole.module';
import { OperatorModule } from '../operator/operator.module';
import { RabbitmqModule } from '../../../rabbitmq/rabbitmq.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ManholeSupport]),
    forwardRef(() => AuthModule),
    forwardRef(() => ManholeModule),
    forwardRef(() => OperatorModule),
    forwardRef(() => RabbitmqModule),
  ],
  controllers: [ManholeSupportController],
  providers: [ManholeSupportService],
  exports: [ManholeSupportService],
})
export class ManholeSupportModule {}
