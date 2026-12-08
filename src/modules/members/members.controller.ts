import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { CreateMembersDto, MembersQueryDto, UpdateMembersDto } from './members.dto.js';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { MembersService } from './members.service.js';

@Controller('members')
export class MembersController {
    constructor(private readonly Members: MembersService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateMembersDto) {
        return this.Members.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: MembersQueryDto) {
        return this.Members.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Members.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin', 'agent')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateMembersDto) {
        return this.Members.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin', 'agent')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Members.remove(id);
    }
}
