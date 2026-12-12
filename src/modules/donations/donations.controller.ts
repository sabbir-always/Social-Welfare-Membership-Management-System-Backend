import { CreateDonationsDto, DonationsQueryDto, UpdateDonationsDto } from './donations.dto.js';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { DonationsService } from './donations.service.js';

@Controller('donations')
export class DonationsController {
    constructor(private readonly Donation: DonationsService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateDonationsDto) {
        return this.Donation.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: DonationsQueryDto) {
        return this.Donation.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Donation.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateDonationsDto) {
        return this.Donation.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Donation.remove(id);
    }
}
