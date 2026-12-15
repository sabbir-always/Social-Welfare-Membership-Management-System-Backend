import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { BeneficiariesQueryDto, CreateBeneficiariesDto, UpdateBeneficiariesDto } from './beneficiaries.dto.js';
import { Distribution, DistributionDocument } from '../distribution/distribution.schema.js';
import { DeleteImage, UploadImage } from '../../common/cloudinary/cloudinary.config.js';
import { Beneficiaries, BeneficiariesDocument } from './beneficiaries.schema.js';
import { isObjectIdOrHexString, Model, QueryFilter } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class BeneficiariesService {
    constructor(
        @InjectModel(Beneficiaries.name) private readonly BeneficiariesModel: Model<BeneficiariesDocument>,
        @InjectModel(Distribution.name) private readonly DistributionModel: Model<DistributionDocument>
    ) { }

    async create(payload: CreateBeneficiariesDto, image: Express.Multer.File, created_by: string) {
        let uploaded: Awaited<ReturnType<typeof UploadImage>>;

        try {
            const [findExistsNid, findExistsPhone] = await Promise.all([
                this.BeneficiariesModel.exists({ nid_number: payload.nid_number }),
                this.BeneficiariesModel.exists({ phone: payload.phone })
            ])

            if (findExistsNid) throw new ConflictException('Nid already exists');
            if (findExistsPhone) throw new ConflictException('Phone already exists');
            uploaded = await UploadImage(image, 'beneficiaries');

            const response = await this.BeneficiariesModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                first_name: payload.first_name,
                last_name: payload.last_name,
                phone: payload.phone,
                nid_number: payload.nid_number,
                family_members: payload.family_members,
                beneficiary_categories: payload.beneficiary_categories,
                gender: payload.gender,
                district: payload.district,
                upazila: payload.upazila,
                union: payload.union,
                village: payload.village,
                notes: payload.notes,
                image: uploaded,
                created_by: created_by
            });

            if (response) {
                return {
                    success: true,
                    message: "Beneficiaries Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (uploaded?.public_id) await DeleteImage(uploaded.public_id).catch(() => undefined);
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: BeneficiariesQueryDto) {
        const { limit, page, search, beneficiary_categories, gender, status } = query;
        const filter: QueryFilter<BeneficiariesDocument> = {};
        try {
            if (search) { filter.$or = [{ $expr: { $regexMatch: { input: { $concat: ['$first_name', ' ', '$last_name'] }, regex: CreateSearchRegex(search), options: 'i' } } }, { nid_number: { $regex: CreateSearchRegex(search), $options: 'i' } }, { phone: { $regex: CreateSearchRegex(search), $options: 'i' } }] };
            if (status && ['pending', 'approved', 'rejected', 'inactive'].includes(status)) { filter.status = status };
            if (beneficiary_categories && ['orphan', 'widow', 'disabled', 'elderly', 'poor_family', 'student', 'patient', 'other'].includes(beneficiary_categories)) { filter.beneficiary_categories = beneficiary_categories };
            if (gender && ['male', 'female', 'other'].includes(gender)) { filter.gender = gender };

            const [response, count] = await Promise.all([
                this.BeneficiariesModel.find(filter)
                    .populate({ path: 'created_by', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.BeneficiariesModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Beneficiaries Fetched Success" : "Beneficiaries Not Found",
                    pagination: CreatePagination(page, limit, count),
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async read(id: string) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Beneficiaries ID');
            const [response, distributions] = await Promise.all([
                this.BeneficiariesModel.findById(id).populate({ path: 'created_by', select: 'first_name last_name phone' }).lean().exec(),
                this.DistributionModel.find({ beneficiaries_id: id }).populate({ path: 'distributed_by', select: 'first_name last_name phone' }).lean().exec()
            ]);
            if (!response) throw new NotFoundException('Beneficiaries Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Beneficiaries Fetched Success",
                    payload: { ...response, distributions: distributions }
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateBeneficiariesDto, image: Express.Multer.File) {
        let uploaded: Awaited<ReturnType<typeof UploadImage>>;

        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Beneficiaries ID');
            const [findBeneficiariesById, findExistsNid, findExistsPhone] = await Promise.all([
                this.BeneficiariesModel.findById(id).lean().exec(),
                payload.nid_number ? this.BeneficiariesModel.exists({ nid_number: payload.nid_number, _id: { $ne: id } }) : null,
                payload.phone ? this.BeneficiariesModel.exists({ phone: payload.phone, _id: { $ne: id } }) : null
            ]);

            if (!findBeneficiariesById) throw new NotFoundException('Beneficiaries Not Found By ID');
            if (findExistsNid) throw new ConflictException('NID Already Exists');
            if (findExistsPhone) throw new ConflictException('Phone Already Exists');
            uploaded = await UploadImage(image, 'beneficiaries');

            const response = await this.BeneficiariesModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                first_name: payload.first_name,
                last_name: payload.last_name,
                phone: payload.phone,
                nid_number: payload.nid_number,
                family_members: payload.family_members,
                beneficiary_categories: payload.beneficiary_categories,
                gender: payload.gender,
                district: payload.district,
                upazila: payload.upazila,
                union: payload.union,
                village: payload.village,
                notes: payload.notes,
                image: uploaded,
                status: payload.status
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                if (uploaded && findBeneficiariesById.image?.public_id) {
                    await DeleteImage(findBeneficiariesById.image.public_id).catch(() => undefined);
                }
                return {
                    success: true,
                    message: "Beneficiaries Updated Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (uploaded?.public_id) await DeleteImage(uploaded.public_id).catch(() => undefined);
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async remove(id: string) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Beneficiaries ID');

            const response = await this.BeneficiariesModel.db.transaction(async (session) => {
                const findBeneficiariesById = await this.BeneficiariesModel.findById(id).session(session).lean().exec();
                if (!findBeneficiariesById) throw new NotFoundException('Beneficiaries Not Found By ID');
                if (findBeneficiariesById.status !== 'rejected') throw new ForbiddenException('Only rejected beneficiaries can be deleted.');
                
                const deleteBeneficiaries = await this.BeneficiariesModel.findByIdAndDelete(id, { session }).lean().exec();
                await this.DistributionModel.deleteMany({ beneficiaries_id: id }, { session }).exec();
                return deleteBeneficiaries;
            });

            if (response) {
                await DeleteImage(response.image?.public_id).catch(() => undefined);
                return {
                    success: true,
                    message: "Beneficiaries With Distribution Deleted Success"
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
