import { AuthenticationQueryDto, ChangePasswordDto, CreateAuthenticationDto, LoginDto, UpdateAuthenticationDto } from './authentication.dto.js';
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { MongooseExceptionError } from '../../common/constants/common.constants.js';
import { Authentication, AuthenticationDocument } from './authentication.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';

@Injectable()
export class AuthenticationService {
    constructor(
        @InjectModel(Authentication.name) private readonly authModel: Model<AuthenticationDocument>,
        private readonly jwtService: JwtService,
    ) { }

    async create(payload: CreateAuthenticationDto) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async show(query: AuthenticationQueryDto) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async read(id: string) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async update(id: string, payload: UpdateAuthenticationDto) {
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

    async login(payload: LoginDto) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }

    async changePassword(id: string, payload: ChangePasswordDto) {
        try {

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            try { MongooseExceptionError(error) } catch (err) { if (err instanceof HttpException) throw err }
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    }
}
