import { Module } from '@nestjs/common';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Members, MembersSchema } from './members.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Members.name, schema: MembersSchema }])],
  controllers: [MembersController],
  providers: [MembersService]
})
export class MembersModule { }
