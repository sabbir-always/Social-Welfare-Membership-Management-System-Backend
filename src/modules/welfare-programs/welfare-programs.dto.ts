import { IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateWelfareProgramsDto {
    @IsNotEmpty() @IsDateString()
    date_and_time: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(3) @MaxLength(100)
    program_name: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsNotEmpty() @IsIn(['education', 'health', 'food', 'clothing', 'housing', 'emergency', 'other'])
    program_types: 'education' | 'health' | 'food' | 'clothing' | 'housing' | 'emergency' | 'other';

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value))
    @IsInt() @Min(0)
    number_of_beneficiaries: number;

    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value))
    @IsInt() @Min(0)
    financial_budget: number;

    @IsNotEmpty() @IsDateString()
    program_start_date: string;

    @Transform(({ value }) => (typeof value === 'string' ? (value.trim() !== '' ? value.trim() : null) : value))
    @IsOptional() @IsDateString()
    program_end_date: string | null;
}

export class UpdateWelfareProgramsDto extends PartialType(CreateWelfareProgramsDto) {
    @IsOptional() @IsIn(['planned', 'ongoing', 'completed', 'cancelled'])
    status: 'planned' | 'ongoing' | 'completed' | 'cancelled';
}

export class WelfareProgramsQueryDto extends PaginationDto {
    @Transform(({ value }) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined))
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['education', 'health', 'food', 'clothing', 'housing', 'emergency', 'other'])
    program_types?: 'education' | 'health' | 'food' | 'clothing' | 'housing' | 'emergency' | 'other';

    @Transform(({ value }) => (value === '' || value === null ? undefined : value))
    @IsOptional() @IsIn(['planned', 'ongoing', 'completed', 'cancelled'])
    status?: 'planned' | 'ongoing' | 'completed' | 'cancelled';
}