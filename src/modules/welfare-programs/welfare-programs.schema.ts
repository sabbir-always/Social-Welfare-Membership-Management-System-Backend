import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type WelfareProgramsDocument = HydratedDocument<WelfarePrograms>;

@Schema({ timestamps: true })
export class WelfarePrograms {
    @Prop({ type: Date, required: true, default: Date.now })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: String, required: true, trim: true, minlength: 3, maxlength: 100 })
    program_name: string;

    @Prop({ type: String, required: true, enum: ['education', 'health', 'food', 'clothing', 'housing', 'emergency', 'other'] })
    program_types: 'education' | 'health' | 'food' | 'clothing' | 'housing' | 'emergency' | 'other';

    @Prop({ type: Number, min: 0, default: 0 })
    number_of_beneficiaries: number;

    @Prop({ type: Number, min: 0, default: 0 })
    financial_budget: number;

    @Prop({ type: Date, required: true })
    program_start_date: Date;

    @Prop({ type: String, default: null })
    program_start_date_formatted: string | null;

    @Prop({ type: Date, default: null })
    program_end_date: Date | null;

    @Prop({ type: String, default: null })
    program_end_date_formatted: string | null;

    @Prop({ type: String, enum: ['planned', 'ongoing', 'completed', 'cancelled'], default: 'planned' })
    status: 'planned' | 'ongoing' | 'completed' | 'cancelled';

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    created_by: Types.ObjectId;
}

export const WelfareProgramsSchema = SchemaFactory.createForClass(WelfarePrograms);