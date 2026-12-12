import { WelfarePrograms, WelfareProgramsSchema } from './welfare-programs.schema.js';
import { WelfareProgramsController } from './welfare-programs.controller.js';
import { WelfareProgramsService } from './welfare-programs.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: WelfarePrograms.name, schema: WelfareProgramsSchema }])],
  controllers: [WelfareProgramsController],
  providers: [WelfareProgramsService]
})
export class WelfareProgramsModule { }
