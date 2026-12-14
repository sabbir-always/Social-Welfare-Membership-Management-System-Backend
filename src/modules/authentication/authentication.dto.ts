import { IsDateString, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { OmitType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateAuthenticationDto {
    @IsNotEmpty() @IsDateString()
    date_and_time: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(30)
    first_name: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(30)
    last_name: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    @IsEmail() @IsNotEmpty() @MinLength(3) @MaxLength(50)
    email: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(11) @MaxLength(11)
    @Matches(/^01[3-9]\d{8}$/, { message: 'Invalid Bangladeshi Phone Number' })
    phone: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(6) @MaxLength(72)
    password: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(6) @MaxLength(72)
    confirm_password: string;
}

export class UpdateAuthenticationDto extends PartialType(OmitType(CreateAuthenticationDto, ['password', 'confirm_password'] as const)) {
    @IsOptional() @IsIn(['superadmin', 'admin', 'agent', 'anonymous'])
    role: 'superadmin' | 'admin' | 'agent' | 'anonymous';

    @IsOptional() @IsIn(['active', 'inactive'])
    status: 'active' | 'inactive';
}

export class ChangePasswordDto {
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(6) @MaxLength(72)
    old_password: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(6) @MaxLength(72)
    new_password: string;
}

export class SigninDto {
    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    @IsString() @IsNotEmpty() @MinLength(1) @MaxLength(50)
    users: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(1)
    password: string;
}

export class AuthenticationQueryDto extends PaginationDto {
    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['superadmin', 'admin', 'agent', 'anonymous'])
    role?: 'superadmin' | 'admin' | 'agent' | 'anonymous';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['active', 'inactive'])
    status?: 'active' | 'inactive';
}