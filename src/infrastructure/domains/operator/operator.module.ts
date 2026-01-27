import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Operator } from './entities/operator.entity';

import { OperatorService } from './operator.service';
import { OperatorController } from './operator.controller';

import { AuthModule } from '../../../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Operator]), forwardRef(() => AuthModule)],
  controllers: [OperatorController],
  providers: [OperatorService],
  exports: [OperatorService],
})
export class OperatorModule {}
