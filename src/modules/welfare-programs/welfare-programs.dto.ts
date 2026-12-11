import { IsDateString, IsIn, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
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
}