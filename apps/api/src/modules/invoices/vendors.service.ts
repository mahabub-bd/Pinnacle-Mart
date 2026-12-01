import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { AdminListQuery } from '../../common/pagination';
import { listWithPagination } from '../../common/pagination';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateVendorDto, UpdateVendorDto } from './dto';

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where: Prisma.VendorWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { contactName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};
    const result = await listWithPagination(
      query.page,
      () => this.prisma.vendor.count({ where }),
      (skip, take) =>
        this.prisma.vendor.findMany({
          where,
          orderBy: { name: 'asc' },
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
    const vendors = Array.isArray(result) ? result : result.items;
    const summaries = vendors.length
      ? await this.prisma.expense.groupBy({
          by: ['vendorId'],
          where: { vendorId: { in: vendors.map((vendor) => vendor.id) } },
          _sum: { amountMinor: true },
          _max: { spentAt: true },
          _count: { _all: true },
        })
      : [];
    const summaryByVendor = new Map<string, {
      totalSpentMinor: number;
      expenseCount: number;
      lastActivity: string | null;
    }>();
    for (const summary of summaries) {
      if (summary.vendorId === null) continue;
      summaryByVendor.set(summary.vendorId, {
        totalSpentMinor: summary._sum.amountMinor ?? 0,
        expenseCount: summary._count._all,
        lastActivity: summary._max.spentAt?.toISOString() ?? null,
      });
    }
    const items = vendors.map((vendor) => ({
      ...vendor,
      ...(summaryByVendor.get(vendor.id) ?? {
        totalSpentMinor: 0,
        expenseCount: 0,
        lastActivity: null,
      }),
    }));

    return Array.isArray(result) ? items : { ...result, items };
  }

  options() {
    return this.prisma.vendor.findMany({
      select: { id: true, name: true, active: true },
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateVendorDto) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('Enter a vendor name.');
    const normalizedName = this.normalizeName(name);
    await this.assertNameAvailable(normalizedName);
    return this.prisma.vendor.create({
      data: {
        name,
        normalizedName,
        contactName: this.optionalText(dto.contactName),
        email: this.optionalText(dto.email),
        phone: this.optionalText(dto.phone),
        address: this.optionalText(dto.address),
        notes: this.optionalText(dto.notes),
        active: dto.active ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateVendorDto) {
    const existing = await this.prisma.vendor.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('That vendor no longer exists.');

    const name = dto.name?.trim() ?? existing.name;
    if (!name) throw new BadRequestException('Enter a vendor name.');
    const normalizedName = this.normalizeName(name);
    if (normalizedName !== existing.normalizedName) {
      await this.assertNameAvailable(normalizedName, id);
    }

    return this.prisma.vendor.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name, normalizedName } : {}),
        ...(dto.contactName !== undefined ? { contactName: this.optionalText(dto.contactName) } : {}),
        ...(dto.email !== undefined ? { email: this.optionalText(dto.email) } : {}),
        ...(dto.phone !== undefined ? { phone: this.optionalText(dto.phone) } : {}),
        ...(dto.address !== undefined ? { address: this.optionalText(dto.address) } : {}),
        ...(dto.notes !== undefined ? { notes: this.optionalText(dto.notes) } : {}),
        ...(dto.active !== undefined ? { active: dto.active } : {}),
      },
    });
  }

  private normalizeName(name: string) {
    return name.toLowerCase();
  }

  private optionalText(value: string | null | undefined) {
    return value?.trim() || null;
  }

  private async assertNameAvailable(normalizedName: string, excludeId?: string) {
    const existing = await this.prisma.vendor.findUnique({ where: { normalizedName } });
    if (existing && existing.id !== excludeId) {
      throw new BadRequestException('A vendor with this name already exists.');
    }
  }
}
