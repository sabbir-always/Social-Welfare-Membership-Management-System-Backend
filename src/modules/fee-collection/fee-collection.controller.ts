import { CreateFeeCollectionDto, FeeCollectionQueryDto, UpdateFeeCollectionDto } from './fee-collection.dto.js';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { FeeCollectionService } from './fee-collection.service.js';

@Controller('fee-collection')
export class FeeCollectionController {
    constructor(private readonly FeeCollection: FeeCollectionService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateFeeCollectionDto) {
        return this.FeeCollection.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: FeeCollectionQueryDto) {
        return this.FeeCollection.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.FeeCollection.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin', 'agent')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateFeeCollectionDto) {
        return this.FeeCollection.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin', 'agent')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.FeeCollection.remove(id);
    }
}
