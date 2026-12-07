import { AuthenticationQueryDto, ChangePasswordDto, CreateAuthenticationDto, SigninDto, UpdateAuthenticationDto } from './authentication.dto.js';
import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { PublicRoute } from '../../common/decorators/public.decorator.js';
import { AuthenticationService } from './authentication.service.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

@ApiBearerAuth()
@Controller('authentication')
export class AuthenticationController {
    constructor(private readonly Authentication: AuthenticationService) { }

    @Post() @PublicRoute()
    create(@Body() payload: CreateAuthenticationDto) {
        return this.Authentication.create(payload);
    }

    @Get() @Roles('superadmin')
    show(@Query() query: AuthenticationQueryDto) {
        return this.Authentication.show(query);
    }

    @Get(':id') @PublicRoute()
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Authentication.read(id);
    }

    @Put(':id') @PublicRoute()
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateAuthenticationDto) {
        return this.Authentication.update(id, payload);
    }

    @Delete(':id') @PublicRoute()
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Authentication.remove(id);
    }

    @Post('signin') @PublicRoute() @Throttle({ default: { limit: 5, ttl: 60000 } })
    signin(@Body() payload: SigninDto) {
        return this.Authentication.signin(payload)
    }

    @Patch('change-password')
    changePassword(@Req() req: any, @Body() payload: ChangePasswordDto) {
        return this.Authentication.changePassword(req.user._id, payload)
    }
}
