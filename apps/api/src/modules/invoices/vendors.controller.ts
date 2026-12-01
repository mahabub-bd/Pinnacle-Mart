import { Body, Controller, Get, Patch, Post, Query, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { CreateVendorDto, UpdateVendorDto } from './dto';
import { VendorsService } from './vendors.service';

@ApiTags('accounting')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/vendors')
export class VendorsController {
  constructor(private readonly vendors: VendorsService) {}

  @Get()
  @ApiOperation({ summary: 'List managed vendors (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.vendors.findAll(query);
  }

  @Get('options')
  @ApiOperation({ summary: 'List vendor options for ledgers (admin)' })
  options() {
    return this.vendors.options();
  }

  @Post()
  @ApiOperation({ summary: 'Create a vendor (admin)' })
  create(@Body() dto: CreateVendorDto) {
    return this.vendors.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update or archive a vendor (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateVendorDto) {
    return this.vendors.update(id, dto);
  }
}
