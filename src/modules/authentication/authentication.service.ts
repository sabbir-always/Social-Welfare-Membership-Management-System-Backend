import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuthenticationQueryDto, ChangePasswordDto, CreateAuthenticationDto, SigninDto, UpdateAuthenticationDto } from './authentication.dto.js';
import { CreateFormattedDateOnly, CreatePagination, CreateSearchRegex, MongooseExceptionError } from '../../common/constants/common.constants.js';
import { Authentication, AuthenticationDocument } from './authentication.schema.js';
import { isObjectIdOrHexString, Model, QueryFilter } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthenticationService {
    constructor(
        @InjectModel(Authentication.name) private readonly AuthenticationModel: Model<AuthenticationDocument>,
        private readonly jwtService: JwtService,
    ) { }

    async create(payload: CreateAuthenticationDto) {
        try {
            const [findExistsEmail, findExistsPhone] = await Promise.all([
                this.AuthenticationModel.exists({ email: { $regex: `^${CreateSearchRegex(payload.email)}$`, $options: 'i' } }),
                this.AuthenticationModel.exists({ phone: { $regex: `^${CreateSearchRegex(payload.phone)}$`, $options: 'i' } })
            ])

            if (findExistsEmail) throw new ConflictException('Email already exists');
            if (findExistsPhone) throw new ConflictException('Phone already exists');

            if (payload.password !== payload.confirm_password) {
                throw new BadRequestException('Confirm password does not match password');
            }

            const response = await this.AuthenticationModel.create({
                date_and_time: payload.date_and_time,
                date_and_time_formatted: CreateFormattedDateOnly(payload.date_and_time),
                first_name: payload.first_name,
                last_name: payload.last_name,
                email: payload.email,
                phone: payload.phone,
                password: payload.password
            });
            const { password: password, ...safe } = response.toObject();
            if (response) {
                return {
                    success: true,
                    message: "Users Created Success",
                    payload: safe
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: AuthenticationQueryDto) {
        const { limit, page, search, role, status } = query;
        const filter: QueryFilter<AuthenticationDocument> = {};
        try {
            if (search) {
                filter.$or = [
                    { $expr: { $regexMatch: { input: { $concat: ['$first_name', ' ', '$last_name'] }, regex: CreateSearchRegex(search), options: 'i' } } },
                    { email: { $regex: CreateSearchRegex(search), $options: 'i' } },
                    { phone: { $regex: CreateSearchRegex(search), $options: 'i' } }];
            }
            if (status && ["active", "inactive"].includes(status)) { filter.status = status };
            if (role && ["superadmin", "admin", "agent", "anonymous"].includes(role)) { filter.role = role };

            const [response, count] = await Promise.all([
                this.AuthenticationModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean().exec(),
                this.AuthenticationModel.countDocuments(filter)
            ]);

            if (response) {
                return {
                    success: response.length > 0 ? true : false,
                    message: response.length > 0 ? "Users Fetched Success" : "Users Not Found",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Users ID');
            const response = await this.AuthenticationModel.findById(id).lean().exec();
            if (!response) throw new NotFoundException('Users Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Users Fetched Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateAuthenticationDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Users ID');
            const [findUserById, findExistsEmail, findExistsPhone] = await Promise.all([
                this.AuthenticationModel.findById(id).lean().exec(),
                payload.email ? this.AuthenticationModel.exists({ email: { $regex: `^${CreateSearchRegex(payload.email)}$`, $options: 'i' }, _id: { $ne: id } }) : null,
                payload.phone ? this.AuthenticationModel.exists({ phone: { $regex: `^${CreateSearchRegex(payload.phone)}$`, $options: 'i' }, _id: { $ne: id } }) : null
            ]);

            if (!findUserById) throw new NotFoundException('Users Not Found By ID');
            if (findUserById.role === "superadmin") throw new ForbiddenException('Superadmin cannot be updated.');
            if (payload.role === 'superadmin') throw new ForbiddenException('Cannot assign superadmin role');
            if (findExistsEmail) throw new ConflictException('Email Already Exists');
            if (findExistsPhone) throw new ConflictException('Phone Already Exists');

            const response = await this.AuthenticationModel.findByIdAndUpdate(id, {
                date_and_time: payload.date_and_time,
                date_and_time_formatted: payload.date_and_time ? CreateFormattedDateOnly(payload.date_and_time) : undefined,
                first_name: payload.first_name,
                last_name: payload.last_name,
                email: payload.email,
                phone: payload.phone,
                role: payload.role,
                status: payload.status
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Users Updated Success",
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
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Users ID');
            const findUserById = await this.AuthenticationModel.findById(id).lean().exec();
            if (!findUserById) throw new NotFoundException('Users Not Found By ID');
            if (findUserById.role === "superadmin") throw new ForbiddenException('Superadmin role cannot be deleted.');
            if (findUserById.status === "active") throw new ForbiddenException('Active users cannot be deleted. Please inactivate the user before deleting.');
            const response = await this.AuthenticationModel.findByIdAndDelete(id).lean().exec();

            if (response) {
                return {
                    success: true,
                    message: "Users Deleted Success"
                }
            }
        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async profile(id: string) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Users ID');
            const response = await this.AuthenticationModel.findById(id).lean().exec();
            if (!response) throw new NotFoundException('Users Not Found By ID');

            if (response) {
                return {
                    success: true,
                    message: "Profile Fetched Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async signin(payload: SigninDto) {
        try {
            const findByUsers = await this.AuthenticationModel.findOne({ $or: [{ email: payload.users }, { phone: payload.users }] }).select('+password').lean().exec();

            const DUMMY_HASH = bcrypt.hashSync('dummy_password_for_timing', 10);
            const isPasswordMatch = await bcrypt.compare(payload.password, findByUsers?.password ?? DUMMY_HASH);
            if (!findByUsers || !isPasswordMatch) throw new UnauthorizedException('Invalid Credentials. Please Try Again');

            if (findByUsers.status !== 'active' || findByUsers.role === 'anonymous') throw new ForbiddenException('Your account is inactive. Please contact the administrator.');
            const CREATE_ACCESS_TOKEN = await this.jwtService.signAsync({ sub: String(findByUsers._id) });

            return {
                success: true,
                message: "Sign In Success",
                payload: CREATE_ACCESS_TOKEN
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async changePassword(id: string, payload: ChangePasswordDto) {
        try {
            if (!isObjectIdOrHexString(id)) throw new BadRequestException('Invalid Users ID');
            const findUserById = await this.AuthenticationModel.findById(id).select('+password').lean().exec();
            if (!findUserById) throw new NotFoundException('Users Not Found By ID');

            const isPasswordMatch = await bcrypt.compare(payload.old_password, findUserById.password);
            if (!isPasswordMatch) throw new BadRequestException('Password is incorrect');
            if (payload.old_password === payload.new_password) throw new BadRequestException('New password must be different');

            const response = await this.AuthenticationModel.findByIdAndUpdate(id, {
                password: payload.new_password,
                password_changed_time: new Date()
            }, { returnDocument: 'after', runValidators: true });

            if (response) {
                return {
                    success: true,
                    message: "Password Updated Success",
                    payload: response
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
