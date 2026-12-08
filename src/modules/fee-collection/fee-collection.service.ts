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

    async create(payload: CreateFeeCollectionDto, collected_by_id: string) {
        try {
            const findMembersById = await this.MembersModel.findById(payload.members_id).lean().exec();
            if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
            if (findMembersById.status !== 'approved') throw new ConflictException('Members Is Inactive, Activate It First');

            const response = await this.FeeCollectionModel.create({
                date_and_time: payload.date_and_time ?? null,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time) ?? null,
                members_id: payload.members_id,
                members_fee_type: payload.members_fee_type,
                amount: payload.amount,
                fee_collection_method: payload.fee_collection_method,
                notes: payload.notes,
                collected_by_id: collected_by_id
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
        const { limit, page, search, members_fee_type, fee_collection_method, date_from, date_to } = query;
        const filter: QueryFilter<FeeCollectionDocument> = {};
        try {
            if (search) {
                const membersIds = await this.MembersModel.find({ $or: [{ $expr: { $regexMatch: { input: { $concat: ['$first_name', ' ', '$last_name'] }, regex: CreateSearchRegex(search), options: 'i' } } }, { nid_number: { $regex: CreateSearchRegex(search), $options: 'i' } }, { phone: { $regex: CreateSearchRegex(search), $options: 'i' } }] }).select('_id').lean().exec();
                filter.members_id = { $in: membersIds.map(member => member._id) };
            }

            if (members_fee_type && ['membership', 'monthly', 'annual', 'donation', 'other'].includes(members_fee_type)) { filter.members_fee_type = members_fee_type };
            if (fee_collection_method && ['cash', 'bkash', 'nagad', 'bank', 'other'].includes(fee_collection_method)) { filter.fee_collection_method = fee_collection_method };
            if (date_from && date_to) { filter.date_and_time = { $gte: new Date(date_from), $lte: new Date(date_to) } }

            const [feeCollections, count] = await Promise.all([
                this.FeeCollectionModel.find(filter)
                    .populate({ path: 'members_id', select: 'first_name last_name phone' })
                    .populate({ path: 'collected_by_id', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.FeeCollectionModel.countDocuments(filter)
            ]);

            const response = feeCollections.map(({ members_id, collected_by_id, ...rest }: any) => {
                return {
                    ...rest,
                    members_id: members_id?._id ?? null,
                    members_name: members_id ? `${members_id.first_name} ${members_id.last_name}` : null,
                    members_phone: members_id?.phone ?? null,
                    collected_by_id: collected_by_id?._id ?? null,
                    collected_by_name: collected_by_id ? `${collected_by_id.first_name} ${collected_by_id.last_name}` : null,
                    collected_by_phone: collected_by_id?.phone ?? null
                }
            })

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
                .populate({ path: 'members_id', select: 'first_name last_name phone' })
                .populate({ path: 'collected_by_id', select: 'first_name last_name phone' }).lean().exec();

            if (!response) throw new NotFoundException('Fee Collection Not Found By ID');
            const { members_id, collected_by_id, ...rest } = response as any;

            if (response) {
                return {
                    success: true,
                    message: "Fee Collection Fetched Success",
                    payload: {
                        ...rest,
                        members_id: members_id?._id ?? null,
                        members_name: members_id ? `${members_id.first_name} ${members_id.last_name}` : null,
                        members_phone: members_id?.phone ?? null,
                        collected_by_id: collected_by_id?._id ?? null,
                        collected_by_name: collected_by_id ? `${collected_by_id.first_name} ${collected_by_id.last_name}` : null,
                        collected_by_phone: collected_by_id?.phone ?? null,
                    }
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
            if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
            if (findMembersById.status !== 'approved') throw new ConflictException('Members Is Inactive, Activate It First');

            const response = await this.FeeCollectionModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time ?? null,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time) ?? null,
                members_id: payload.members_id,
                members_fee_type: payload.members_fee_type,
                amount: payload.amount,
                fee_collection_method: payload.fee_collection_method,
                notes: payload.notes
            }, { new: true, runValidators: true });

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
