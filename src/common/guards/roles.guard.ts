import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ROLES_KEY, UserRole, } from '../decorators/roles.decorator.js';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
        if (!roles || roles.length === 0) { return true }

        const { user } = context.switchToHttp().getRequest<{ user: { _id: string, role: UserRole } }>();
        if (!user || !roles.includes(user.role)) { throw new ForbiddenException('You do not have permission') }
        return true;
    }
}
