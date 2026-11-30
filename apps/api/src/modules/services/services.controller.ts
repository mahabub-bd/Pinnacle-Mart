import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { CreateServiceDto, UpdateServiceDto } from './dto';
import { ServicesService } from './services.service';

@ApiTags('public')
@Public()
@Controller('services')
export class ServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @ApiOperation({ summary: 'List published services' })
  findAll() {
    return this.services.findPublished();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get a published service by slug' })
  findOne(@Param('slug') slug: string) {
    return this.services.findBySlug(slug);
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/services')
export class AdminServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @ApiOperation({ summary: 'List all services (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.services.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a service (admin)' })
  create(@Body() dto: CreateServiceDto) {
    return this.services.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a service (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.services.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a service (admin)' })
  remove(@Param('id') id: string) {
    return this.services.remove(id);
  }
}
