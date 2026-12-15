import { CreateFeeCollectionDto, FeeCollectionQueryDto, UpdateFeeCollectionDto } from './fee-collection.dto.js';
import { BadRequestException, ConflictException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { FeeCollection, FeeCollectionDocument } from './fee-collection.schema.js';
import { Members, MembersDocument } from '../members/members.schema.js';
import { isObjectIdOrHexString, Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter } from 'mongoose';

@Injectable()
export class FeeCollectionService {
    constructor(
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>
    ) { }

    async create(payload: CreateFeeCollectionDto, collected_by: string) {
        try {
            const findMembersById = await this.MembersModel.findById(payload.members_id).lean().exec();
            if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
            if (findMembersById.status !== 'approved') throw new ConflictException('Members Is Inactive, Activate It First');

            const response = await this.FeeCollectionModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                members_id: payload.members_id,
                amount: payload.amount,
                collection_method: payload.collection_method,
                notes: payload.notes,
                collected_by: collected_by
            });

            if (response) {
                return {
                    success: true,
                    message: "Fee Collection Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: FeeCollectionQueryDto) {
        const { limit, page, search, collection_method, date_from, date_to } = query;
        const filter: QueryFilter<FeeCollectionDocument> = {};
        try {
            if (search) {
                const membersIds = await this.MembersModel.find({ $or: [{ $expr: { $regexMatch: { input: { $concat: ['$first_name', ' ', '$last_name'] }, regex: CreateSearchRegex(search), options: 'i' } } }, { nid_number: { $regex: CreateSearchRegex(search), $options: 'i' } }, { phone: { $regex: CreateSearchRegex(search), $options: 'i' } }] }).select('_id').lean().exec();
                filter.members_id = { $in: membersIds.map(member => member._id) };
            }

            if (collection_method && ['cash', 'bkash', 'nagad', 'bank', 'other'].includes(collection_method)) { filter.collection_method = collection_method };
            if (date_from || date_to) {
                const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
                const from = date_from ? new Date(dateOnly.test(date_from) ? `${date_from}T00:00:00.000+06:00` : date_from) : undefined;
                const to = date_to ? new Date(dateOnly.test(date_to) ? `${date_to}T23:59:59.999+06:00` : date_to) : undefined;
                if ((from && isNaN(from.getTime())) || (to && isNaN(to.getTime()))) throw new BadRequestException('Invalid date range');
                filter.date_and_time = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
            }

            const [response, count] = await Promise.all([
                this.FeeCollectionModel.find(filter)
                    .populate({ path: 'members_id', select: 'first_name last_name phone members_type members_fee' })
                    .populate({ path: 'collected_by', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.FeeCollectionModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Fee Collections Fetched Success" : "Fee Collections Not Found",
                    pagination: CreatePagination(page, limit, count),
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    };

    async read(id: string) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Fee Collection ID');
            const response = await this.FeeCollectionModel.findById(id)
                .populate({ path: 'members_id', select: 'first_name last_name phone members_type members_fee' })
                .populate({ path: 'collected_by', select: 'first_name last_name phone' }).lean().exec();

            if (!response) throw new NotFoundException('Fee Collection Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Fee Collection Fetched Success",
                    payload: response
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateFeeCollectionDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Fee Collection ID');
            const [findFeeCollectionById, findMembersById] = await Promise.all([
                this.FeeCollectionModel.findById(id).lean().exec(),
                payload.members_id ? this.MembersModel.findById(payload.members_id).lean().exec() : null
            ]);

            if (!findFeeCollectionById) throw new NotFoundException('Fee Collection Not Found By ID');
            if (payload.members_id) {
                if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
                if (findMembersById.status !== 'approved') throw new ConflictException('Members Is Inactive, Activate It First');
            }

            const response = await this.FeeCollectionModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                members_id: payload.members_id,
                amount: payload.amount,
                collection_method: payload.collection_method,
                notes: payload.notes
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Fee Collection Updated Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async remove(id: string) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Fee Collection ID');
            const findFeeCollectionById = await this.FeeCollectionModel.findById(id).lean().exec();
            if (!findFeeCollectionById) throw new NotFoundException('Fee Collection Not Found By ID');
            const response = await this.FeeCollectionModel.findByIdAndDelete(id).lean().exec();

            if (response) {
                return {
                    success: true,
                    message: "Fee Collection Deleted Success"
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
