import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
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

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { role: { contains: search, mode: 'insensitive' as const } },
            { bio: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const orderBy = [{ order: 'asc' as const }, { createdAt: 'asc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.teamMember.count({ where }),
      (skip, take) =>
        this.prisma.teamMember.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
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
