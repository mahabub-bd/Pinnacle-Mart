import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
import { CreateTestimonialDto, UpdateTestimonialDto } from './dto';

@Injectable()
export class TestimonialsService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { author: { contains: search, mode: 'insensitive' as const } },
            { company: { contains: search, mode: 'insensitive' as const } },
            { role: { contains: search, mode: 'insensitive' as const } },
            { quote: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const orderBy = [{ order: 'asc' as const }, { createdAt: 'asc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.testimonial.count({ where }),
      (skip, take) =>
        this.prisma.testimonial.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
  }

  create(dto: CreateTestimonialDto) {
    return this.prisma.testimonial.create({ data: { ...dto } });
  }

  async update(id: string, dto: UpdateTestimonialDto) {
    const existing = await this.prisma.testimonial.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('That testimonial no longer exists.');
    return this.prisma.testimonial.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string) {
    await this.prisma.testimonial.delete({ where: { id } });
    return { id, deleted: true };
  }
}
