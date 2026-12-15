import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { CreateDistributionDto, DistributionQueryDto, UpdateDistributionDto } from './distribution.dto.js';
import { WelfarePrograms, WelfareProgramsDocument } from '../welfare-programs/welfare-programs.schema.js';
import { Beneficiaries, BeneficiariesDocument } from '../beneficiaries/beneficiaries.schema.js';
import { Distribution, DistributionDocument } from './distribution.schema.js';
import { isObjectIdOrHexString, Model, QueryFilter, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class DistributionService {
    constructor(
        @InjectModel(Distribution.name) private readonly DistributionModel: Model<DistributionDocument>,
        @InjectModel(WelfarePrograms.name) private readonly WelfareProgramsModel: Model<WelfareProgramsDocument>,
        @InjectModel(Beneficiaries.name) private readonly BeneficiariesModel: Model<BeneficiariesDocument>
    ) { }

    async create(payload: CreateDistributionDto, distributed_by: string) {
        try {
            const [findBeneficiariesById, findWelfareProgramById] = await Promise.all([
                this.BeneficiariesModel.findById(payload.beneficiaries_id).lean().exec(),
                this.WelfareProgramsModel.findById(payload.programs_id).lean().exec()
            ])

            if (!findBeneficiariesById) throw new NotFoundException('Beneficiaries Not Found By ID');
            if (findBeneficiariesById.status !== 'approved') throw new ConflictException('Beneficiary Is Not Approved');
            if (!findWelfareProgramById) throw new NotFoundException('Welfare Programs Not Found By ID');
            if (['cancelled', 'completed'].includes(findWelfareProgramById.status)) throw new ConflictException('Welfare Program Is Closed');

            const response = await this.DistributionModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                programs_id: payload.programs_id,
                beneficiaries_id: payload.beneficiaries_id,
                distribution_items: payload.distribution_items,
                notes: payload.notes,
                distributed_by: distributed_by
            });

            if (response) {
                return {
                    success: true,
                    message: "Distribution Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: DistributionQueryDto) {
        const { limit, page, programs_id, beneficiaries_id, status } = query;
        const filter: QueryFilter<DistributionDocument> = {};
        try {
            if (programs_id) filter.programs_id = new Types.ObjectId(programs_id);
            if (beneficiaries_id) filter.beneficiaries_id = new Types.ObjectId(beneficiaries_id);
            if (status && ['pending', 'distributed', 'cancelled'].includes(status)) { filter.status = status };

            const [response, count] = await Promise.all([
                this.DistributionModel.find(filter)
                    .populate({ path: 'programs_id', select: 'program_name program_types' })
                    .populate({ path: 'beneficiaries_id', select: 'first_name last_name phone beneficiary_categories' })
                    .populate({ path: 'distributed_by', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.DistributionModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Distribution Fetched Success" : "Distribution Not Found",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Distribution ID');
            const response = await this.DistributionModel.findById(id)
                .populate({ path: 'programs_id', select: 'program_name program_types' })
                .populate({ path: 'beneficiaries_id', select: 'first_name last_name phone beneficiary_categories' })
                .populate({ path: 'distributed_by', select: 'first_name last_name phone' }).lean().exec()
            if (!response) throw new NotFoundException('Distribution Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Distribution Fetched Success",
                    payload: response
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateDistributionDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Distribution ID');
            const [findDistributionById, findBeneficiariesById, findWelfareProgramsById] = await Promise.all([
                this.DistributionModel.findById(id).lean().exec(),
                payload.beneficiaries_id ? this.BeneficiariesModel.findById(payload.beneficiaries_id).lean().exec() : null,
                payload.programs_id ? this.WelfareProgramsModel.findById(payload.programs_id).lean().exec() : null,
            ]);

            if (!findDistributionById) throw new NotFoundException('Distribution Not Found By ID');
            if (payload.beneficiaries_id && !findBeneficiariesById) throw new NotFoundException('Beneficiaries Not Found By ID');
            if (payload.programs_id && !findWelfareProgramsById) throw new NotFoundException('WelfarePrograms Not Found By ID');

            const response = await this.DistributionModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                programs_id: payload.programs_id,
                beneficiaries_id: payload.beneficiaries_id,
                distribution_items: payload.distribution_items,
                notes: payload.notes,
                status: payload.status
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Distribution Updated Success",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Distribution ID');
            const findDistributionById = await this.DistributionModel.findById(id).lean().exec();
            if (!findDistributionById) throw new NotFoundException('Distribution Not Found By ID');
            const response = await this.DistributionModel.findByIdAndDelete(id).lean().exec();

            if (response) {
                return {
                    success: true,
                    message: "Distribution Deleted Success"
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
