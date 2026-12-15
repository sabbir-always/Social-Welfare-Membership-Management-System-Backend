import { IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateDonationsDto {
    @IsNotEmpty() @IsDateString()
    date_and_time: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(60)
    donor_name: string;

    @Transform(({ value }) => (typeof value === 'string' ? (value.trim() !== '' ? value.trim() : null) : value))
    @IsOptional() @IsString() @MinLength(11) @MaxLength(11)
    @Matches(/^01[3-9]\d{8}$/, { message: 'Invalid Bangladeshi Phone Number' })
    donor_phone: string | null;

    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? Number(value) : value)
    @IsInt() @Min(1) @Max(10000000)
    amount: number;

    @IsNotEmpty() @IsIn(['cash', 'bkash', 'nagad', 'bank', 'other'])
    donation_method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    @Transform(({ value }) => (typeof value === 'string' ? (value.trim() !== '' ? value.trim() : null) : value))
    @IsOptional() @IsString() @MaxLength(200)
    notes: string | null;
}

export class UpdateDonationsDto extends PartialType(CreateDonationsDto) {
    // @IsOptional() @IsIn(['pending', 'completed', 'failed', 'refunded'])
    // status: 'pending' | 'completed' | 'failed' | 'refunded';
}

export class DonationsQueryDto extends PaginationDto {
    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => value === '' || value === null ? undefined : value)
    @IsOptional() @IsIn(['cash', 'bkash', 'nagad', 'bank', 'other'])
    donation_method?: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    // @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    // @IsOptional() @IsIn(['pending', 'completed', 'failed', 'refunded'])
    // status: 'pending' | 'completed' | 'failed' | 'refunded';
}