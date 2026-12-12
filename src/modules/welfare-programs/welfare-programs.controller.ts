import { CreateWelfareProgramsDto, UpdateWelfareProgramsDto, WelfareProgramsQueryDto } from './welfare-programs.dto.js';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { WelfareProgramsService } from './welfare-programs.service.js';
import { Roles } from '../../common/decorators/roles.decorator.js';

@Controller('welfare-programs')
export class WelfareProgramsController {
    constructor(private readonly WelfareProgram: WelfareProgramsService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateWelfareProgramsDto) {
        return this.WelfareProgram.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: WelfareProgramsQueryDto) {
        return this.WelfareProgram.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.WelfareProgram.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateWelfareProgramsDto) {
        return this.WelfareProgram.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.WelfareProgram.remove(id);
    }
}
