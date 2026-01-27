import { Module } from '@nestjs/common';

import { LocationModule } from './domains/location/location.module';
import { PoleModule } from './domains/pole/pole.module';
import { ManholeModule } from './domains/manhole/manhole.module';
import { OperatorModule } from './domains/operator/operator.module';
import { PoleSupportModule } from './domains/pole-support/pole-support.module';
import { ManholeSupportModule } from './domains/manhole-support/manhole-support.module';

@Module({
  imports: [
    LocationModule,
    PoleModule,
    ManholeModule,
    OperatorModule,
    PoleSupportModule,
    ManholeSupportModule,
  ],
})
export class InfrastructureModule {}
