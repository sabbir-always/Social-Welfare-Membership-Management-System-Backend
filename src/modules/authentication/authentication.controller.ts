import { AuthenticationQueryDto, CreateAuthenticationDto, UpdateAuthenticationDto } from './authentication.dto.js';
import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { AuthenticationService } from './authentication.service.js';
import { Roles } from '../../common/decorators/roles.decorator.js';

@Controller('authentication')
export class AuthenticationController {
    constructor(private readonly Authentication: AuthenticationService) { }

    @Post()
    create(@Body() payload: CreateAuthenticationDto) {
        return this.Authentication.create(payload);
    }

    @Get()
    show(@Query() query: AuthenticationQueryDto) {
        return this.Authentication.show(query);
    }

    @Get(':id')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Authentication.read(id);
    }

    @Put(':id')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateAuthenticationDto) {
        return this.Authentication.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Authentication.remove(id);
    }
}
