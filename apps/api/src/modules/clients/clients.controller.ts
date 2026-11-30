import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { ClientsService } from './clients.service';
import { CreateClientDto, UpdateClientDto } from './dto';

@ApiTags('public')
@Public()
@Controller('clients')
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'List published clients' })
  findAll() {
    return this.clients.findPublished();
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/clients')
export class AdminClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'List all clients (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.clients.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one client with contact details (admin)' })
  findOne(@Param('id') id: string) {
    return this.clients.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a client (admin)' })
  create(@Body() dto: CreateClientDto) {
    return this.clients.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a client (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateClientDto) {
    return this.clients.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a client (admin)' })
  remove(@Param('id') id: string) {
    return this.clients.remove(id);
  }
}
