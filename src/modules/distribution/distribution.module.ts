import { Module } from '@nestjs/common';
import { DistributionController } from './distribution.controller.js';
import { DistributionService } from './distribution.service.js';

@Module({
  controllers: [DistributionController],
  providers: [DistributionService]
})
export class DistributionModule {}
