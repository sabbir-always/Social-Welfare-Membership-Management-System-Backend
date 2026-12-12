import { IsDateString, IsIn, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateBeneficiariesDto {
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

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @Matches(/^(\d{10}|\d{13}|\d{17})$/, { message: 'NID must be 10, 13 or 17 digits' })
    nid_number: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsNotEmpty() @IsIn(['male', 'female', 'other'])
    gender: 'male' | 'female' | 'other';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsNotEmpty() @IsIn(['orphan', 'widow', 'disabled', 'elderly', 'poor_family', 'student', 'patient', 'other'])
    beneficiary_categories: 'orphan' | 'widow' | 'disabled' | 'elderly' | 'poor_family' | 'student' | 'patient' | 'other';

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value))
    @IsInt() @Min(1) @Max(100)
    family_members: number;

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
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(50)
    village: string;

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsObject()
    image: object;

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(500)
    notes: string;
}

export class UpdateBeneficiariesDto extends PartialType(CreateBeneficiariesDto) {
    @IsOptional() @IsIn(['pending', 'approved', 'rejected', 'inactive'])
    status: 'pending' | 'approved' | 'rejected' | 'inactive';
}

export class BeneficiariesQueryDto extends PaginationDto {
    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['orphan', 'widow', 'disabled', 'elderly', 'poor_family', 'student', 'patient', 'other'])
    beneficiary_categories?: 'orphan' | 'widow' | 'disabled' | 'elderly' | 'poor_family' | 'student' | 'patient' | 'other';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['male', 'female', 'other'])
    gender?: 'male' | 'female' | 'other';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['pending', 'approved', 'rejected', 'inactive'])
    status?: 'pending' | 'approved' | 'rejected' | 'inactive';
}