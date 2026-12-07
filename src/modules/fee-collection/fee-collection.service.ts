import { CreateFeeCollectionDto, FeeCollectionQueryDto, UpdateFeeCollectionDto } from './fee-collection.dto.js';
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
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
