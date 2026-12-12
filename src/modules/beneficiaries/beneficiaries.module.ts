import { Distribution, DistributionSchema } from '../distribution/distribution.schema.js';
import { Beneficiaries, BeneficiariesSchema } from './beneficiaries.schema.js';
import { BeneficiariesController } from './beneficiaries.controller.js';
import { BeneficiariesService } from './beneficiaries.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: Beneficiaries.name, schema: BeneficiariesSchema }, { name: Distribution.name, schema: DistributionSchema }])],
  controllers: [BeneficiariesController],
  providers: [BeneficiariesService]
})
export class BeneficiariesModule { }
