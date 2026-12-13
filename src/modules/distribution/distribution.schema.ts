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

    @Prop({ type: String, required: true, trim: true, maxlength: 100, default: null })
    distribution_items: string | null;

    @Prop({ type: String, enum: ['pending', 'distributed', 'cancelled'], default: 'pending' })
    status: 'pending' | 'distributed' | 'cancelled';

    @Prop({ type: String, trim: true, maxlength: 500, default: null })
    notes: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    distributed_by: Types.ObjectId;
}

export const DistributionSchema = SchemaFactory.createForClass(Distribution);