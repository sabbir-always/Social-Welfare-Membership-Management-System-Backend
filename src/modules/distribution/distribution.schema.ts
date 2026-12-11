import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type DistributionDocument = HydratedDocument<Distribution>;

@Schema({ timestamps: true })
export class Distribution {
    @Prop({ type: Date, required: true, default: Date.now })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: Types.ObjectId, ref: 'WelfarePrograms', required: true })
    programs_id: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Beneficiaries', required: true })
    beneficiaries_id: Types.ObjectId;

    @Prop({ type: String, required: true, enum: ['cash', 'food', 'housing', 'clothing', 'medicine', 'education', 'other'] })
    distribution_type: 'cash' | 'food' | 'housing' | 'clothing' | 'medicine' | 'education' | 'other';

    @Prop({ type: String, trim: true, maxlength: 100, default: null })
    item_name: string | null;

    @Prop({ type: Number, min: 1, max: 100, default: 1 })
    quantity: number;

    @Prop({ type: String, enum: ['pending', 'distributed', 'cancelled'], default: 'pending' })
    status: 'pending' | 'distributed' | 'cancelled';

    @Prop({ type: String, trim: true, maxlength: 500, default: null })
    notes: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    distributed_by: Types.ObjectId;
}

export const DistributionSchema = SchemaFactory.createForClass(Distribution);