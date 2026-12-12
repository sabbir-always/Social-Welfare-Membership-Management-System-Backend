import { IsDateString, IsIn, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateDistributionDto {
    @IsNotEmpty() @IsDateString()
    date_and_time: string;

    @IsString() @IsNotEmpty() @IsMongoId()
    programs_id: string;

    @IsString() @IsNotEmpty() @IsMongoId()
    beneficiaries_id: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsNotEmpty() @IsIn(['cash', 'food', 'housing', 'clothing', 'medicine', 'education', 'other'])
    distribution_type: 'cash' | 'food' | 'housing' | 'clothing' | 'medicine' | 'education' | 'other';

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(100)
    item_name: string;

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value))
    @IsInt() @Min(1) @Max(100)
    quantity: number;

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(500)
    notes: string;
}

export class UpdateDistributionDto extends PartialType(CreateDistributionDto) {
    @IsOptional() @IsIn(['pending', 'distributed', 'cancelled'])
    status: 'pending' | 'distributed' | 'cancelled';
}

export class DistributionQueryDto extends PaginationDto {
    @IsOptional() @IsString() @IsMongoId()
    programs_id: string;

    @IsOptional() @IsString() @IsMongoId()
    beneficiaries_id: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['cash', 'food', 'housing', 'clothing', 'medicine', 'education', 'other'])
    distribution_type?: 'cash' | 'food' | 'housing' | 'clothing' | 'medicine' | 'education' | 'other';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['pending', 'distributed', 'cancelled'])
    status?: 'pending' | 'distributed' | 'cancelled';
}