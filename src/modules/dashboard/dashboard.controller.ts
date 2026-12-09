import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service.js';
import { Roles } from '../../common/decorators/roles.decorator.js';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly Dashboard: DashboardService) { }

    @Get() @Roles('superadmin', 'admin', 'agent')
    show() { return this.Dashboard.show() }
}
