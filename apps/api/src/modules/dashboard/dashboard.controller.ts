import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/roles.decorator';
import { DashboardService } from './dashboard.service';

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/stats')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  stats() {
    return this.dashboard.stats();
  }
}
