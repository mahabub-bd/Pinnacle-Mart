import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './dto';

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.teamMember.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  findAll() {
    return this.prisma.teamMember.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
  }

  create(dto: CreateTeamMemberDto) {
    return this.prisma.teamMember.create({ data: { ...dto } });
  }

  async update(id: string, dto: UpdateTeamMemberDto) {
    const existing = await this.prisma.teamMember.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('That team member no longer exists.');
    return this.prisma.teamMember.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string) {
    await this.prisma.teamMember.delete({ where: { id } });
    return { id, deleted: true };
  }
}
