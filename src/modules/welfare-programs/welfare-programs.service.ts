import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { CreateWelfareProgramsDto, UpdateWelfareProgramsDto, WelfareProgramsQueryDto } from './welfare-programs.dto.js';
import { Distribution, DistributionDocument } from '../distribution/distribution.schema.js';
import { WelfarePrograms, WelfareProgramsDocument } from './welfare-programs.schema.js';
import { isObjectIdOrHexString, Model, QueryFilter } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class WelfareProgramsService {
    constructor(
        @InjectModel(WelfarePrograms.name) private readonly WelfareProgramModel: Model<WelfareProgramsDocument>,
        @InjectModel(Distribution.name) private readonly DistributionModel: Model<DistributionDocument>
    ) { }

    async create(payload: CreateWelfareProgramsDto, created_by: string) {
        try {
            if (payload.program_end_date && new Date(payload.program_end_date) < new Date(payload.program_start_date)) {
                throw new BadRequestException('Program end date cannot be before start date');
            }

            const response = await this.WelfareProgramModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                program_name: payload.program_name,
                program_types: payload.program_types,
                number_of_beneficiaries: payload.number_of_beneficiaries,
                financial_budget: payload.financial_budget,
                program_start_date: payload.program_start_date,
                program_start_date_formatted: CreateFormattedDateOnly(payload.program_start_date),
                program_end_date: payload.program_end_date,
                program_end_date_formatted: CreateFormattedDateOnly(payload.program_end_date),
                created_by: created_by
            });

            if (response) {
                return {
                    success: true,
                    message: "Welfare Program Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: WelfareProgramsQueryDto) {
        const { limit, page, search, program_types, status } = query;
        const filter: QueryFilter<WelfareProgramsDocument> = {};

        try {
            if (search) { filter.$or = [{ program_name: { $regex: CreateSearchRegex(search), $options: 'i' } }] }
            if (program_types && ['education', 'health', 'food', 'clothing', 'housing', 'emergency', 'other'].includes(program_types)) { filter.program_types = program_types };
            if (status && ['planned', 'ongoing', 'completed', 'cancelled'].includes(status)) { filter.status = status };

            const [response, count] = await Promise.all([
                this.WelfareProgramModel.find(filter)
                    .populate({ path: 'created_by', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.WelfareProgramModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Welfare Program Fetched Success" : "Welfare Program Not Found",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Welfare Program ID');
            const response = await this.WelfareProgramModel.findById(id)
                .populate({ path: 'created_by', select: 'first_name last_name phone' }).lean().exec();

            if (!response) throw new NotFoundException('Welfare Program Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Welfare Program Fetched Success",
                    payload: response
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateWelfareProgramsDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Welfare Programs ID');
            const findWelfareProgramById = await this.WelfareProgramModel.findById(id).lean().exec();
            if (!findWelfareProgramById) throw new NotFoundException('Welfare Programs Not Found By ID');

            const startDate = payload.program_start_date ? new Date(payload.program_start_date) : findWelfareProgramById.program_start_date;
            const endDate = payload.program_end_date === undefined ? findWelfareProgramById.program_end_date : (payload.program_end_date ? new Date(payload.program_end_date) : null);
            if (startDate && endDate && endDate < startDate) {
                throw new BadRequestException('Program end date cannot be before start date');
            }

            const response = await this.WelfareProgramModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                program_name: payload.program_name,
                program_types: payload.program_types,
                number_of_beneficiaries: payload.number_of_beneficiaries,
                financial_budget: payload.financial_budget,
                program_start_date: payload.program_start_date,
                program_start_date_formatted: payload.program_start_date ? CreateFormattedDateOnly(payload.program_start_date) : undefined,
                program_end_date: payload.program_end_date,
                program_end_date_formatted: payload.program_end_date === undefined ? undefined : CreateFormattedDateOnly(payload.program_end_date),
                status: payload.status,
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Welfare Programs Updated Success",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Welfare Programs ID');
            const response = await this.WelfareProgramModel.db.transaction(async (session) => {
                const findWelfareProgramById = await this.WelfareProgramModel.findById(id).session(session).lean().exec();
                if (!findWelfareProgramById) throw new NotFoundException('Welfare Programs Not Found By ID');

                const deleteWelfareProgram = await this.WelfareProgramModel.findByIdAndDelete(id, { session }).lean().exec();
                await this.DistributionModel.deleteMany({ programs_id: id }, { session }).exec();
                return deleteWelfareProgram;
            });

            if (response) {
                return {
                    success: true,
                    message: "Welfare Programs With Distribution Deleted Success"
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
