import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ensureUniqueSlug } from '../../common/slug';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
import { CreateServiceDto, UpdateServiceDto } from './dto';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.service.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const service = await this.prisma.service.findFirst({ where: { slug, published: true } });
    if (!service) throw new NotFoundException('We could not find that service.');
    return service;
  }

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { slug: { contains: search, mode: 'insensitive' as const } },
            { tagline: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const orderBy = [{ order: 'asc' as const }, { createdAt: 'asc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.service.count({ where }),
      (skip, take) =>
        this.prisma.service.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
  }

  async create(dto: CreateServiceDto) {
    const slug = await ensureUniqueSlug(this.prisma.service, dto.slug || dto.title);
    return this.prisma.service.create({ data: { ...dto, slug } });
  }

  async update(id: string, dto: UpdateServiceDto) {
    const current = await this.prisma.service.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('That service no longer exists.');

    const data: any = { ...dto };
    if (dto.slug !== undefined) {
      data.slug = await ensureUniqueSlug(this.prisma.service, dto.slug || dto.title || current.title, id);
    } else if (dto.title && !current.slug) {
      data.slug = await ensureUniqueSlug(this.prisma.service, dto.title, id);
    }

    return this.prisma.service.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.prisma.service.delete({ where: { id } });
    return { id, deleted: true };
  }
}
