import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { CreateExpenseDto, ExpenseQueryDto, UpdateExpenseDto } from './expense.dto.js';
import { isObjectIdOrHexString, Model, QueryFilter } from 'mongoose';
import { Expense, ExpenseDocument } from './expense.schema.js';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class ExpenseService {
    constructor(@InjectModel(Expense.name) private readonly ExpenseModel: Model<ExpenseDocument>) { }

    async create(payload: CreateExpenseDto, created_by: string) {
        try {
            const response = await this.ExpenseModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                expense_name: payload.expense_name,
                expense_type: payload.expense_type,
                amount: payload.amount,
                expense_method: payload.expense_method,
                notes: payload.notes,
                created_by: created_by
            });

            if (response) {
                return {
                    success: true,
                    message: "Expense Created Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: ExpenseQueryDto) {
        const { limit, page, search, expense_method } = query;
        const filter: QueryFilter<ExpenseDocument> = {};
        try {
            if (search) { filter.$or = [{ expense_name: { $regex: CreateSearchRegex(search), $options: 'i' } }, { expense_type: { $regex: CreateSearchRegex(search), $options: 'i' } }] };
            if (expense_method && ['cash', 'bkash', 'nagad', 'bank', 'other'].includes(expense_method)) { filter.expense_method = expense_method };

            const [response, count] = await Promise.all([
                this.ExpenseModel.find(filter)
                    .populate({ path: 'created_by', select: 'first_name last_name phone' })
                    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.ExpenseModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Expense Fetched Success" : "Expense Not Found",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Expense ID');
            const response = await this.ExpenseModel.findById(id)
                .populate({ path: 'created_by', select: 'first_name last_name phone' }).lean().exec();

            if (!response) throw new NotFoundException('Expense Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Expense Fetched Success",
                    payload: response
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateExpenseDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Expense ID');
            const findExpenseById = await this.ExpenseModel.findById(id).lean().exec();
            if (!findExpenseById) throw new NotFoundException('Expense Not Found By ID');

            const response = await this.ExpenseModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                expense_name: payload.expense_name,
                expense_type: payload.expense_type,
                amount: payload.amount,
                expense_method: payload.expense_method,
                notes: payload.notes
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Expense Updated Success",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Expense ID');
            const findExpenseById = await this.ExpenseModel.findById(id).lean().exec();
            if (!findExpenseById) throw new NotFoundException('Expense Not Found By ID');
            const response = await this.ExpenseModel.findByIdAndDelete(id).lean().exec();

            if (response) {
                return {
                    success: true,
                    message: "Expense Deleted Success"
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
