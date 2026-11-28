import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ensureUniqueSlug } from '../../common/slug';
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

  findAll() {
    return this.prisma.project.findMany({
      orderBy: [{ order: 'asc' }, { year: 'desc' }],
    });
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
