import { Module } from '@nestjs/common';
import { MembersTypesController } from './members-types.controller.js';
import { MembersTypesService } from './members-types.service.js';

@Module({
  controllers: [MembersTypesController],
  providers: [MembersTypesService]
})
export class MembersTypesModule {}
