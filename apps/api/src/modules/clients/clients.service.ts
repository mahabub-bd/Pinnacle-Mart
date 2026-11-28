import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto';

const optionalUrl = (value?: string | null) => (value && value.trim() ? value.trim() : null);

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  findPublished() {
    return this.prisma.client.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  findAll() {
    return this.prisma.client.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
  }

  create(dto: CreateClientDto) {
    return this.prisma.client.create({
      data: {
        ...dto,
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
