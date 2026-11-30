import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ensureUniqueSlug } from '../../common/slug';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
import { CreateProjectDto, UpdateProjectDto } from './dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished(featuredOnly = false) {
    return this.prisma.project.findMany({
      where: { published: true, ...(featuredOnly ? { featured: true } : {}) },
      orderBy: [{ order: 'asc' }, { year: 'desc' }],
    });
  }

  async findBySlug(slug: string) {
    const project = await this.prisma.project.findFirst({ where: { slug, published: true } });
    if (!project) throw new NotFoundException('We could not find that case study.');
    return project;
  }

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { client: { contains: search, mode: 'insensitive' as const } },
            { industry: { contains: search, mode: 'insensitive' as const } },
            { summary: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const orderBy = [{ order: 'asc' as const }, { year: 'desc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.project.count({ where }),
      (skip, take) =>
        this.prisma.project.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
  }

  async create(dto: CreateProjectDto) {
    const slug = await ensureUniqueSlug(this.prisma.project, dto.slug || dto.title);
    return this.prisma.project.create({ data: { ...dto, slug } });
  }

  async update(id: string, dto: UpdateProjectDto) {
    const current = await this.prisma.project.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('That case study no longer exists.');

    const data: any = { ...dto };
    if (dto.slug !== undefined) {
      data.slug = await ensureUniqueSlug(this.prisma.project, dto.slug || dto.title || current.title, id);
    }

    return this.prisma.project.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.prisma.project.delete({ where: { id } });
    return { id, deleted: true };
  }
}
