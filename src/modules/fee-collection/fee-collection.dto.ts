import { IsDateString, IsIn, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { PartialType } from '@nestjs/swagger';

export class CreateFeeCollectionDto {
    @IsOptional() @IsDateString()
    date_and_time?: string;

    @IsString() @IsNotEmpty() @IsMongoId()
    members_id: string;

    @IsNotEmpty() @IsIn(['membership', 'monthly', 'annual', 'donation', 'other'])
    members_fee_type: 'membership' | 'monthly' | 'annual' | 'donation' | 'other';

    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? Number(value) : value)
    @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(1) @Max(10000000)
    amount: number;

    @IsNotEmpty() @IsIn(['cash', 'bkash', 'nagad', 'bank', 'other'])
    fee_collection_method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    // @IsOptional() @IsIn(['pending', 'completed', 'failed', 'refunded'])
    // status: 'pending' | 'completed' | 'failed' | 'refunded';

    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined)
    @IsOptional() @IsString() @MaxLength(200)
    notes: string;
}

export class UpdateFeeCollectionDto extends PartialType(CreateFeeCollectionDto) { }

export class FeeCollectionQueryDto extends PaginationDto {
    @Transform(({ value }) => typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined)
    @IsOptional() @IsString() @MaxLength(100)
    search?: string;

    @Transform(({ value }) => value === '' || value === null ? undefined : value)
    @IsOptional() @IsIn(['membership', 'monthly', 'annual', 'donation', 'other'])
    members_fee_type?: 'membership' | 'monthly' | 'annual' | 'donation' | 'other';

    @Transform(({ value }) => value === '' || value === null ? undefined : value)
    @IsOptional() @IsIn(['cash', 'bkash', 'nagad', 'bank', 'other'])
    fee_collection_method?: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    // @Transform(({ value }) => value === '' || value === null ? undefined : value)
    // @IsOptional() @IsIn(['pending', 'completed', 'failed', 'refunded'])
    // status?: 'pending' | 'completed' | 'failed' | 'refunded';

    @Transform(({ value }) => value === '' || value === null ? undefined : value)
    @IsOptional() @IsDateString()
    date_from?: string;

    @Transform(({ value }) => value === '' || value === null ? undefined : value)
    @IsOptional() @IsDateString()
    date_to?: string;
}
