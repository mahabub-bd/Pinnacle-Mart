import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './dto';
import { TeamService } from './team.service';

@ApiTags('public')
@Public()
@Controller('team')
export class TeamController {
  constructor(private readonly team: TeamService) {}

  @Get()
  @ApiOperation({ summary: 'List published team members' })
  findAll() {
    return this.team.findPublished();
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/team')
export class AdminTeamController {
  constructor(private readonly team: TeamService) {}

  @Get()
  @ApiOperation({ summary: 'List all team members (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.team.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a team member (admin)' })
  create(@Body() dto: CreateTeamMemberDto) {
    return this.team.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a team member (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateTeamMemberDto) {
    return this.team.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a team member (admin)' })
  remove(@Param('id') id: string) {
    return this.team.remove(id);
  }
}
