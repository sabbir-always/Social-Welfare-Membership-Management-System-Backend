import { CreateFeeCollectionDto, FeeCollectionQueryDto, UpdateFeeCollectionDto } from './fee-collection.dto.js';
import { ConflictException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { MongooseExceptionError } from '../../common/constants/common.constants.js';
import { FeeCollection, FeeCollectionDocument } from './fee-collection.schema.js';
import { Members, MembersDocument } from '../members/members.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class FeeCollectionService {
    constructor(
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>
    ) { }

    async create(payload: CreateFeeCollectionDto) {
        try {
            const [findMembersById] = await Promise.all([this.MembersModel.findById(payload.members_id).lean().exec()]);
            if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
            if (findMembersById.status !== 'approved') throw new ConflictException('Members Is Inactive, Activate It First');

            

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: FeeCollectionQueryDto) {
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

    async update(id: string, payload: UpdateFeeCollectionDto) {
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
