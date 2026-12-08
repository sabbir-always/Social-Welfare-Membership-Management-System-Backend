import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { FeeCollection, FeeCollectionDocument } from '../fee-collection/fee-collection.schema.js';
import { CreateMembersDto, MembersQueryDto, UpdateMembersDto } from './members.dto.js';
import { isObjectIdOrHexString, Model, QueryFilter } from 'mongoose';
import { Members, MembersDocument } from './members.schema.js';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class MembersService {
    constructor(
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>,
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>
    ) { }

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
        const { limit, page, search, blood_group, members_type, status } = query;
        const filter: QueryFilter<MembersDocument> = {};
        try {
            if (search) { filter.$or = [{ $expr: { $regexMatch: { input: { $concat: ['$first_name', ' ', '$last_name'] }, regex: CreateSearchRegex(search), options: 'i' } } }, { nid_number: { $regex: CreateSearchRegex(search), $options: 'i' } }, { phone: { $regex: CreateSearchRegex(search), $options: 'i' } }] };
            if (status && ['pending', 'approved', 'rejected', 'inactive'].includes(status)) { filter.status = status };
            if (members_type && ['general', 'life', 'donor', 'executive', 'honorary', 'volunteer'].includes(members_type)) { filter.members_type = members_type };
            if (blood_group && ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(blood_group)) { filter.blood_group = blood_group };

            const [response, count] = await Promise.all([
                this.MembersModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.MembersModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Members Fetched Success" : "Members Not Found",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Members ID');
            const [response, feeCollection] = await Promise.all([
                this.MembersModel.findById(id).lean().exec(),
                this.FeeCollectionModel.find({ members_id: id }).lean().exec()
            ]);
            if (!response) throw new NotFoundException('Members Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Members Fetched Success",
                    payload: { ...response, fee_collections: feeCollection }
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateMembersDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Users ID');
            const [findMembersById, findExistsNid, findExistsPhone] = await Promise.all([
                this.MembersModel.findById(id).lean().exec(),
                payload.nid_number ? this.MembersModel.exists({ nid_number: { $regex: `^${CreateSearchRegex(payload.nid_number)}$`, $options: 'i' }, _id: { $ne: id } }) : null,
                payload.phone ? this.MembersModel.exists({ phone: { $regex: `^${CreateSearchRegex(payload.phone)}$`, $options: 'i' }, _id: { $ne: id } }) : null
            ]);

            if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
            if (findExistsNid) throw new ConflictException('NID Already Exists');
            if (findExistsPhone) throw new ConflictException('Phone Already Exists');

            const response = await this.MembersModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time ?? null,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time) ?? null,
                first_name: payload.first_name,
                last_name: payload.last_name,
                phone: payload.phone,
                nid_number: payload.nid_number,
                gender: payload.gender,
                blood_group: payload.blood_group,
                members_type: payload.members_type,
                members_fee: payload.members_fee,
                district: payload.district,
                upazila: payload.upazila,
                union: payload.union,
                address: payload.address,
                image: payload.image,
                status: payload.status
            }, { new: true, runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Members Updated Success",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Members ID');
            const findMembersById = await this.MembersModel.findById(id).lean().exec();
            if (!findMembersById) throw new NotFoundException('Members Not Found By ID');
            if (findMembersById.status === "approved") throw new ForbiddenException('Members cannot be deleted. Please inactivate the members before deleting.');
            const response = await this.MembersModel.findByIdAndDelete(id).lean().exec();

            if (response) {
                return {
                    success: true,
                    message: "Members Deleted Success"
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
