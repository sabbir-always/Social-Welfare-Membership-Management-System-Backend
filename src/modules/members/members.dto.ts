import { IsDateString, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform, Type } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateMembersDto {
    @IsNotEmpty() @IsDateString()
    date_and_time: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(30)
    first_name: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(30)
    last_name: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(11) @MaxLength(11)
    @Matches(/^01[3-9]\d{8}$/, { message: 'Invalid Bangladeshi Phone Number' })
    phone: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsDateString()
    date_of_birth: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['male', 'female', 'other'])
    gender: 'male' | 'female' | 'other';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    blood_group: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty()
    @Matches(/^(\d{10}|\d{13}|\d{17})$/, { message: 'NID must be 10, 13 or 17 digits' })
    nid_number: string;

    @IsNotEmpty() @IsIn(['general', 'life', 'donor', 'executive', 'honorary', 'volunteer'])
    members_type: 'general' | 'life' | 'donor' | 'executive' | 'honorary' | 'volunteer';

    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? Number(value) : value)
    @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(0) @Max(10000000)
    members_fee: number;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(50)
    district: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(50)
    upazila: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(50)
    union: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(10) @MaxLength(200)
    address: string;

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(500)
    image: string;
}

export class UpdateMembersDto extends PartialType(CreateMembersDto) {
    @IsOptional() @IsIn(['pending', 'approved', 'rejected', 'inactive'])
    status: 'pending' | 'approved' | 'rejected' | 'inactive';
}

export class MembersQueryDto extends PaginationDto {
    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['general', 'life', 'donor', 'executive', 'honorary', 'volunteer'])
    members_type?: 'general' | 'life' | 'donor' | 'executive' | 'honorary' | 'volunteer';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['pending', 'approved', 'rejected', 'inactive'])
    status?: 'pending' | 'approved' | 'rejected' | 'inactive';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    blood_group?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
}