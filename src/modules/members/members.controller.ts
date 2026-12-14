import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { CreateMembersDto, MembersQueryDto, UpdateMembersDto } from './members.dto.js';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { MembersService } from './members.service.js';

const ImageInterceptor = FileInterceptor('image', {
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ? cb(null, true) : cb(new BadRequestException('Only JPG, PNG or WEBP image allowed'), false)
});

@Controller('members')
export class MembersController {
    constructor(private readonly Members: MembersService) { }

    @Post() @Roles('superadmin', 'admin', 'agent') @UseInterceptors(ImageInterceptor)
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateMembersDto, @UploadedFile() image: Express.Multer.File) {
        return this.Members.create(payload, image, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: MembersQueryDto) {
        return this.Members.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Members.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin') @UseInterceptors(ImageInterceptor)
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateMembersDto, @UploadedFile() image: Express.Multer.File) {
        return this.Members.update(id, payload, image);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Members.remove(id);
    }
}
