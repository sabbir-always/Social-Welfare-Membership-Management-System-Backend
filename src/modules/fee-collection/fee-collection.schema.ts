import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type FeeCollectionDocument = HydratedDocument<FeeCollection>;

@Schema({ timestamps: true })
export class FeeCollection {
    @Prop({ type: Date, required: true, default: Date.now })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Members', required: true })
    members_id: Types.ObjectId;

    @Prop({ type: String, required: true, enum: ['membership', 'monthly', 'annual', 'donation', 'other'] })
    members_fee_type: 'membership' | 'monthly' | 'annual' | 'donation' | 'other';

    @Prop({ type: Number, required: true, min: 1 })
    amount: number;

    @Prop({ type: String, required: true, enum: ['cash', 'bkash', 'nagad', 'bank', 'other'] })
    fee_collection_method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    // @Prop({ type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' })
    // status: 'pending' | 'completed' | 'failed' | 'refunded';

    @Prop({ type: String, trim: true, maxlength: 500, default: null })
    notes: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    collected_by_id: Types.ObjectId;
}

export const FeeCollectionSchema = SchemaFactory.createForClass(FeeCollection);
