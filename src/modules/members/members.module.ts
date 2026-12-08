import { FeeCollection, FeeCollectionSchema } from '../fee-collection/fee-collection.schema.js';
import { Members, MembersSchema } from './members.schema.js';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: Members.name, schema: MembersSchema }, { name: FeeCollection.name, schema: FeeCollectionSchema }])],
  controllers: [MembersController],
  providers: [MembersService]
})
export class MembersModule { }
