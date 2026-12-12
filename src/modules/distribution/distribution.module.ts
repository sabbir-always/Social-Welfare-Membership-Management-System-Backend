import { WelfarePrograms, WelfareProgramsSchema } from '../welfare-programs/welfare-programs.schema.js';
import { Beneficiaries, BeneficiariesSchema } from '../beneficiaries/beneficiaries.schema.js';
import { Distribution, DistributionSchema } from './distribution.schema.js';
import { DistributionController } from './distribution.controller.js';
import { DistributionService } from './distribution.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: Distribution.name, schema: DistributionSchema }, { name: WelfarePrograms.name, schema: WelfareProgramsSchema }, { name: Beneficiaries.name, schema: BeneficiariesSchema }])],
  controllers: [DistributionController],
  providers: [DistributionService]
})
export class DistributionModule { }
