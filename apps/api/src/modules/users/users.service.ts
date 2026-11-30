import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto, ListUsersQuery, UpdateUserDto } from './dto';

const USER_PAGE_SIZE = 10;

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListUsersQuery) {
    const search = query.search?.trim();
    const searchRole = search?.toUpperCase();
    const role =
      searchRole === Role.ADMIN || searchRole === Role.EDITOR ? searchRole : undefined;
    const where: Prisma.UserWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            ...(role ? [{ role }] : []),
          ],
        }
      : {};

    const total = await this.prisma.user.count({ where });
    const pageCount = Math.max(1, Math.ceil(total / USER_PAGE_SIZE));
    const requestedPage = Number(query.page);
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, pageCount)
      : 1;
    const items = await this.prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: [{ createdAt: 'desc' }, { name: 'asc' }],
      skip: (page - 1) * USER_PAGE_SIZE,
      take: USER_PAGE_SIZE,
    });

    return { items, total, page, limit: USER_PAGE_SIZE, pageCount };
  }

  async create(dto: CreateUserDto) {
    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email: dto.email.trim().toLowerCase(),
        passwordHash: await bcrypt.hash(dto.password, 12),
        role: dto.role ?? Role.EDITOR,
      },
      select: userSelect,
    });
    return user;
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!existing) throw new NotFoundException('That user no longer exists.');

    if (id === actorId && dto.role !== undefined && dto.role !== existing.role) {
      throw new BadRequestException('You cannot change your own account role.');
    }

    if (existing.role === Role.ADMIN && dto.role === Role.EDITOR) {
      await this.ensureAnotherAdminExists();
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
        ...(dto.role !== undefined ? { role: dto.role } : {}),
        ...(dto.password ? { passwordHash: await bcrypt.hash(dto.password, 12) } : {}),
      },
      select: userSelect,
    });
  }

  async remove(id: string, actorId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!existing) throw new NotFoundException('That user no longer exists.');
    if (id === actorId) throw new BadRequestException('You cannot delete your own account.');

    if (existing.role === Role.ADMIN) await this.ensureAnotherAdminExists();

    await this.prisma.user.delete({ where: { id } });
    return { id, deleted: true };
  }

  private async ensureAnotherAdminExists() {
    const adminCount = await this.prisma.user.count({ where: { role: Role.ADMIN } });
    if (adminCount <= 1) {
      throw new BadRequestException('At least one administrator account must remain.');
    }
  }
}
