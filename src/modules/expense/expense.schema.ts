import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type ExpenseDocument = HydratedDocument<Expense>;

@Schema({ timestamps: true })
export class Expense {
    @Prop({ type: Date, required: true, default: Date.now })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: String, required: true, trim: true, minlength: 3, maxlength: 100 })
    expense_name: string;

    @Prop({ type: String, required: true, trim: true, minlength: 3, maxlength: 100 })
    expense_type: string;

    @Prop({ type: Number, required: true, min: 1 })
    amount: number;

    @Prop({ type: String, required: true, enum: ['cash', 'bkash', 'nagad', 'bank', 'other'] })
    payment_method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';
    
    @Prop({ type: String, trim: true, maxlength: 500, default: null })
    notes: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    created_by: Types.ObjectId;
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);