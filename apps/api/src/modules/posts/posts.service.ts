import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ensureUniqueSlug } from '../../common/slug';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
import { CreatePostDto, UpdatePostDto } from './dto';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.post.findMany({
      where: { published: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findBySlug(slug: string) {
    const post = await this.prisma.post.findFirst({ where: { slug, published: true } });
    if (!post) throw new NotFoundException('We could not find that article.');
    return post;
  }

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { category: { contains: search, mode: 'insensitive' as const } },
            { author: { contains: search, mode: 'insensitive' as const } },
            { excerpt: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const orderBy = [{ publishedAt: 'desc' as const }, { createdAt: 'desc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.post.count({ where }),
      (skip, take) =>
        this.prisma.post.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
  }

  async create(dto: CreatePostDto) {
    const slug = await ensureUniqueSlug(this.prisma.post, dto.slug || dto.title);
    return this.prisma.post.create({
      data: {
        ...dto,
        slug,
        publishedAt: dto.publishedAt
          ? new Date(dto.publishedAt)
          : dto.published
            ? new Date()
            : null,
      },
    });
  }

  async update(id: string, dto: UpdatePostDto) {
    const current = await this.prisma.post.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('That article no longer exists.');

    const data: any = { ...dto };
    if (dto.slug !== undefined) {
      data.slug = await ensureUniqueSlug(this.prisma.post, dto.slug || dto.title || current.title, id);
    }
    if (dto.publishedAt) {
      data.publishedAt = new Date(dto.publishedAt);
    } else if (dto.published === true && !current.publishedAt) {
      data.publishedAt = new Date();
    }

    return this.prisma.post.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.prisma.post.delete({ where: { id } });
    return { id, deleted: true };
  }
}
