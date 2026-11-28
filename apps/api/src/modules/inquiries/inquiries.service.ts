import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInquiryDto, ListInquiriesQuery, UpdateInquiryDto } from './dto';

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateInquiryDto) {
    // Honeypot filled in → almost certainly a bot. Accept quietly, store nothing.
    if (dto.website && dto.website.trim().length > 0) {
      return { ok: true, id: null };
    }

    const { website, ...data } = dto;
    const inquiry = await this.prisma.inquiry.create({
      data: {
        ...data,
        email: data.email.trim().toLowerCase(),
        source: data.source?.trim() || 'website',
      },
      select: { id: true },
    });

    return { ok: true, id: inquiry.id };
  }

  async list(query: ListInquiriesQuery) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(5, Number(query.limit) || 10));
    const status = query.status && query.status !== 'ALL' ? query.status : undefined;
    const search = query.search?.trim();

    const where: Prisma.InquiryWhereInput = {
      ...(status ? { status: status as any } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { company: { contains: search, mode: 'insensitive' } },
              { message: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total, grouped] = await Promise.all([
      this.prisma.inquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.inquiry.count({ where }),
      this.prisma.inquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);

    const counts: Record<string, number> = { ALL: 0 };
    for (const row of grouped) {
      counts[row.status] = row._count._all;
      counts.ALL += row._count._all;
    }

    return {
      items,
      total,
      page,
      limit,
      pageCount: Math.max(1, Math.ceil(total / limit)),
      counts,
    };
  }

  async findOne(id: string) {
    const inquiry = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!inquiry) throw new NotFoundException('That enquiry no longer exists.');
    return inquiry;
  }

  async update(id: string, dto: UpdateInquiryDto) {
    await this.findOne(id);
    return this.prisma.inquiry.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string) {
    await this.prisma.inquiry.delete({ where: { id } });
    return { id, deleted: true };
  }
}
