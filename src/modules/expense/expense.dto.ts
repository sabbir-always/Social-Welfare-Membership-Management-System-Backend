import { IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateExpenseDto {
    @IsNotEmpty() @IsDateString()
    date_and_time: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(3) @MaxLength(100)
    expense_name: string;

    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString() @IsNotEmpty() @MinLength(3) @MaxLength(100)
    expense_type: string;

    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? Number(value) : value)
    @IsInt() @Min(1) @Max(10000000)
    amount: number;

    @IsNotEmpty() @IsIn(['cash', 'bkash', 'nagad', 'bank', 'other'])
    expense_method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    @Transform(({ value }) => (typeof value === 'string' ? (value.trim() !== '' ? value.trim() : null) : value))
    @IsOptional() @IsString() @MaxLength(200)
    notes: string | null;
}

export class UpdateExpenseDto extends PartialType(CreateExpenseDto) { }

export class ExpenseQueryDto extends PaginationDto {
    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined)
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => value === '' || value === null ? undefined : value)
    @IsOptional() @IsIn(['cash', 'bkash', 'nagad', 'bank', 'other'])
    expense_method?: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';
}