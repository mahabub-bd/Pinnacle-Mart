import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const existing = await this.prisma.siteSetting.findUnique({ where: { id: 1 } });
    if (existing) return existing;
    return this.prisma.siteSetting.create({ data: { id: 1 } });
  }

  async update(dto: Record<string, any>) {
    await this.get();
    return this.prisma.siteSetting.update({ where: { id: 1 }, data: dto });
  }
}
