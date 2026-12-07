import { ConflictException, HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { CreateMembersDto, MembersQueryDto, UpdateMembersDto } from './members.dto.js';
import { Members, MembersDocument } from './members.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class MembersService {
    constructor(@InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>) { }

    async create(payload: CreateMembersDto) {
        try {
            const [findExistsNid, findExistsPhone] = await Promise.all([
                this.MembersModel.exists({ nid_number: { $regex: `^${CreateSearchRegex(payload.nid_number)}$`, $options: 'i' } }),
                this.MembersModel.exists({ phone: { $regex: `^${CreateSearchRegex(payload.phone)}$`, $options: 'i' } })
            ])

            if (findExistsNid) throw new ConflictException('Nid already exists');
            if (findExistsPhone) throw new ConflictException('Phone already exists');

            const response = await this.MembersModel.create({
                date_and_time: payload.date_and_time ?? null,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time) ?? null,
                first_name: payload.first_name,
                last_name: payload.last_name,
                phone: payload.phone,
                nid_number: payload.nid_number,
                date_of_birth: payload.date_of_birth,
                gender: payload.gender,
                blood_group: payload.blood_group,
                members_type: payload.members_type,
                members_fee: payload.members_fee,
                district: payload.district,
                upazila: payload.upazila,
                union: payload.union,
                address: payload.address,
                image: payload.image
            });

            if (response) {
                return {
                    success: true,
                    message: "Member Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: MembersQueryDto) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    };

    async read(id: string) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateMembersDto) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async remove(id: string) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
