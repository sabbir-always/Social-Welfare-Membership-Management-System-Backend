import { CreateDistributionDto, DistributionQueryDto, UpdateDistributionDto } from './distribution.dto.js';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { DistributionService } from './distribution.service.js';

@Controller('distribution')
export class DistributionController {
    constructor(private readonly Distribution: DistributionService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateDistributionDto) {
        return this.Distribution.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: DistributionQueryDto) {
        return this.Distribution.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Distribution.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateDistributionDto) {
        return this.Distribution.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Distribution.remove(id);
    }
}
