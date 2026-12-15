import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { CreateDonationsDto, DonationsQueryDto, UpdateDonationsDto } from './donations.dto.js';
import { isObjectIdOrHexString, Model, QueryFilter } from 'mongoose';
import { Donations, DonationsDocument } from './donations.schema.js';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class DonationsService {
    constructor(@InjectModel(Donations.name) private readonly DonationModel: Model<DonationsDocument>) { }

    async create(payload: CreateDonationsDto, collected_by: string) {
        try {
            const response = await this.DonationModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                donor_name: payload.donor_name,
                donor_phone: payload.donor_phone,
                amount: payload.amount,
                donation_method: payload.donation_method,
                notes: payload.notes,
                collected_by: collected_by
            });

            if (response) {
                return {
                    success: true,
                    message: "Donation Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: DonationsQueryDto) {
        const { limit, page, search, donation_method } = query;
        const filter: QueryFilter<DonationsDocument> = {};
        try {
            if (search) { filter.$or = [{ donor_name: { $regex: CreateSearchRegex(search), $options: 'i' } }, { donor_phone: { $regex: CreateSearchRegex(search), $options: 'i' } }] }
            if (donation_method && ['cash', 'bkash', 'nagad', 'bank', 'other'].includes(donation_method)) { filter.donation_method = donation_method };

            const [response, count] = await Promise.all([
                this.DonationModel.find(filter)
                    .populate({ path: 'collected_by', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.DonationModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Donation Fetched Success" : "Donation Not Found",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Donation ID');
            const response = await this.DonationModel.findById(id)
                .populate({ path: 'collected_by', select: 'first_name last_name phone' }).lean().exec();

            if (!response) throw new NotFoundException('Donation Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Donation Fetched Success",
                    payload: response
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateDonationsDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Donation ID');
            const findDonationById = await this.DonationModel.findById(id).lean().exec();
            if (!findDonationById) throw new NotFoundException('Donation Not Found By ID');

            const response = await this.DonationModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                donor_name: payload.donor_name,
                donor_phone: payload.donor_phone,
                amount: payload.amount,
                donation_method: payload.donation_method,
                notes: payload.notes
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Donation Updated Success",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Donation ID');
            const findDonationById = await this.DonationModel.findById(id).lean().exec();
            if (!findDonationById) throw new NotFoundException('Donation Not Found By ID');
            const response = await this.DonationModel.findByIdAndDelete(id).lean().exec();

            if (response) {
                return {
                    success: true,
                    message: "Donation Deleted Success"
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
