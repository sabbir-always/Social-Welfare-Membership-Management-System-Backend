import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { BeneficiariesService } from './beneficiaries.service.js';
import { BeneficiariesQueryDto, CreateBeneficiariesDto, UpdateBeneficiariesDto } from './beneficiaries.dto.js';

@Controller('beneficiaries')
export class BeneficiariesController {
    constructor(private readonly Beneficiaries: BeneficiariesService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateBeneficiariesDto) {
        return this.Beneficiaries.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: BeneficiariesQueryDto) {
        return this.Beneficiaries.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Beneficiaries.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateBeneficiariesDto) {
        return this.Beneficiaries.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Beneficiaries.remove(id);
    }
}
