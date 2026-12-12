import { CreateExpenseDto, ExpenseQueryDto, UpdateExpenseDto } from './expense.dto.js';
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { MongooseObjectIdPipe } from '../../common/pipes/mongoose-object-id.pipe.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ExpenseService } from './expense.service.js';

@Controller('expense')
export class ExpenseController {
    constructor(private readonly Expense: ExpenseService) { }

    @Post() @Roles('superadmin', 'admin', 'agent')
    create(@Req() req: { user: { _id: string } }, @Body() payload: CreateExpenseDto) {
        return this.Expense.create(payload, req.user._id);
    }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show(@Query() query: ExpenseQueryDto) {
        return this.Expense.show(query);
    }

    @Get(':id') @Roles('superadmin', 'admin', 'agent')
    read(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Expense.read(id);
    }

    @Put(':id') @Roles('superadmin', 'admin')
    update(@Param('id', MongooseObjectIdPipe) id: string, @Body() payload: UpdateExpenseDto) {
        return this.Expense.update(id, payload);
    }

    @Delete(':id') @Roles('superadmin', 'admin')
    remove(@Param('id', MongooseObjectIdPipe) id: string) {
        return this.Expense.remove(id);
    }
}
