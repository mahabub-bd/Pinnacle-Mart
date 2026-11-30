import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
import { CreateClientDto, UpdateClientDto } from './dto';

const optionalUrl = (value?: string | null) => (value && value.trim() ? value.trim() : null);
const optionalText = (value?: string | null) => (value && value.trim() ? value.trim() : null);

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.client.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        sector: true,
        note: true,
        linkUrl: true,
        logoUrl: true,
        order: true,
        published: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { sector: { contains: search, mode: 'insensitive' as const } },
            { note: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
            { phone: { contains: search, mode: 'insensitive' as const } },
            { address: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const orderBy = [{ order: 'asc' as const }, { createdAt: 'asc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.client.count({ where }),
      (skip, take) =>
        this.prisma.client.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
  }

  async findOne(id: string) {
    const client = await this.prisma.client.findUnique({ where: { id } });
    if (!client) throw new NotFoundException('That client no longer exists.');
    return client;
  }

  create(dto: CreateClientDto) {
    return this.prisma.client.create({
      data: {
        ...dto,
        email: optionalText(dto.email),
        phone: optionalText(dto.phone),
        address: optionalText(dto.address),
        linkUrl: optionalUrl(dto.linkUrl),
        logoUrl: optionalUrl(dto.logoUrl),
      },
    });
  }

  async update(id: string, dto: UpdateClientDto) {
    const existing = await this.prisma.client.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('That client no longer exists.');

    return this.prisma.client.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.email !== undefined ? { email: optionalText(dto.email) } : {}),
        ...(dto.phone !== undefined ? { phone: optionalText(dto.phone) } : {}),
        ...(dto.address !== undefined ? { address: optionalText(dto.address) } : {}),
        ...(dto.linkUrl !== undefined ? { linkUrl: optionalUrl(dto.linkUrl) } : {}),
        ...(dto.logoUrl !== undefined ? { logoUrl: optionalUrl(dto.logoUrl) } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.prisma.client.delete({ where: { id } });
    return { id, deleted: true };
  }
}
