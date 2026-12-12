import { Donations, DonationsSchema } from './donations.schema.js';
import { DonationsController } from './donations.controller.js';
import { DonationsService } from './donations.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: Donations.name, schema: DonationsSchema }])],
  controllers: [DonationsController],
  providers: [DonationsService]
})
export class DonationsModule { }
