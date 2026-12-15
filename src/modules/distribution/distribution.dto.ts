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

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsNotEmpty() @IsString() @MaxLength(100)
    distribution_items: string;

    @Transform(({ value }) => (typeof value === 'string' ? (value.trim() !== '' ? value.trim() : null) : value))
    @IsOptional() @IsString() @MaxLength(200)
    notes: string | null;
}

export class UpdateDistributionDto extends PartialType(CreateDistributionDto) {
    @IsOptional() @IsIn(['pending', 'distributed', 'cancelled'])
    status: 'pending' | 'distributed' | 'cancelled';
}

export class DistributionQueryDto extends PaginationDto {
    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsString() @IsMongoId()
    programs_id?: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsString() @IsMongoId()
    beneficiaries_id?: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['pending', 'distributed', 'cancelled'])
    status?: 'pending' | 'distributed' | 'cancelled';
}