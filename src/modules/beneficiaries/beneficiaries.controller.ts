import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { BeneficiariesService } from './beneficiaries.service.js';
import { BeneficiariesQueryDto, CreateBeneficiariesDto, UpdateBeneficiariesDto } from './beneficiaries.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';

const ImageInterceptor = FileInterceptor('image', {
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ? cb(null, true) : cb(new BadRequestException('Only JPG, PNG or WEBP image allowed'), false)
});

@Controller('beneficiaries')
export class BeneficiariesController {
    constructor(private readonly Beneficiaries: BeneficiariesService) { }

    @Post() @Roles('superadmin', 'admin', 'agent') @UseInterceptors(ImageInterceptor)
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateBeneficiariesDto, @UploadedFile() image: Express.Multer.File) {
        return this.Beneficiaries.create(payload, image, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: BeneficiariesQueryDto) {
        return this.Beneficiaries.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Beneficiaries.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin') @UseInterceptors(ImageInterceptor)
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateBeneficiariesDto, @UploadedFile() image: Express.Multer.File) {
        return this.Beneficiaries.update(id, payload, image);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Beneficiaries.remove(id);
    }
}
