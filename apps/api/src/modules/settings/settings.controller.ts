import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import { UpdateSettingsDto } from '../inquiries/dto';
import { SettingsService } from './settings.service';

@ApiTags('public')
@Public()
@Controller('settings')
export class PublicSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Public site settings' })
  get() {
    return this.settings.get();
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/settings')
export class AdminSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get site settings (admin)' })
  get() {
    return this.settings.get();
  }

  @Patch()
  @ApiOperation({ summary: 'Update site settings (admin)' })
  update(@Body() dto: UpdateSettingsDto) {
    return this.settings.update(dto as Record<string, any>);
  }
}
