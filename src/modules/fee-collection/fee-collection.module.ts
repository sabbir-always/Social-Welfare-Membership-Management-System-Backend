import { Module } from '@nestjs/common';
import { FeeCollectionController } from './fee-collection.controller.js';
import { FeeCollectionService } from './fee-collection.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Members, MembersSchema } from '../members/members.schema.js';
import { FeeCollection, FeeCollectionSchema } from './fee-collection.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: FeeCollection.name, schema: FeeCollectionSchema }, { name: Members.name, schema: MembersSchema }])],
  controllers: [FeeCollectionController],
  providers: [FeeCollectionService]
})
export class FeeCollectionModule { }
