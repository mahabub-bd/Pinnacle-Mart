import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../../common/public.decorator';
import { Roles } from '../../common/roles.decorator';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './dto';
import { TeamService } from './team.service';

@ApiTags('public')
@Public()
@Controller('team')
export class TeamController {
  constructor(private readonly team: TeamService) {}

  @Get()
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
  findAll() {
    return this.team.findAll();
  }

  @Post()
  create(@Body() dto: CreateTeamMemberDto) {
    return this.team.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTeamMemberDto) {
    return this.team.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.team.remove(id);
  }
}
