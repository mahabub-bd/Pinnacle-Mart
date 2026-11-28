import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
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

  findAll() {
    return this.prisma.testimonial.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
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
