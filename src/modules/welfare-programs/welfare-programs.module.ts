import { Module } from '@nestjs/common';
import { WelfareProgramsController } from './welfare-programs.controller.js';
import { WelfareProgramsService } from './welfare-programs.service.js';

@Module({
  controllers: [WelfareProgramsController],
  providers: [WelfareProgramsService]
})
export class WelfareProgramsModule {}
