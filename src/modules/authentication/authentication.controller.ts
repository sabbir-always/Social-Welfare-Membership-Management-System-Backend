import { AuthenticationQueryDto, ChangePasswordDto, CreateAuthenticationDto, SigninDto, UpdateAuthenticationDto } from './authentication.dto.js';
import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { PublicRoute } from '../../common/decorators/public.decorator.js';
import { AuthenticationService } from './authentication.service.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Throttle } from '@nestjs/throttler';

@Controller('authentication')
export class AuthenticationController {
    constructor(private readonly Authentication: AuthenticationService) { }

    @Post('signin') @PublicRoute() @Throttle({ default: { limit: 5, ttl: 60000 } })
    signin(@Body() payload: SigninDto) {
        return this.Authentication.signin(payload);
    }

    @Post() @Roles('superadmin', 'admin', 'agent')
    @Patch('change-password')
    changePassword(@Req() req: { user: { _id: string } }, @Body() payload: ChangePasswordDto) {
        return this.Authentication.changePassword(req.user._id, payload);
    }

    @Post() @Roles('superadmin', 'admin', 'agent')
    @Get('profile')
    profile(@Req() req: { user: { _id: string } }) {
        return this.Authentication.profile(req.user._id);
    }

    @Post() @Roles('superadmin')
    create(@Body() payload: CreateAuthenticationDto) {
        return this.Authentication.create(payload);
    }

    @Get() @Roles('superadmin')
    show(@Query() query: AuthenticationQueryDto) {
        return this.Authentication.show(query);
    }

    @Get(':id') @Roles('superadmin')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Authentication.read(id);
    }

    @Put(':id') @Roles('superadmin')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateAuthenticationDto) {
        return this.Authentication.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Authentication.remove(id);
    }
}