import { Injectable } from '@nestjs/common';
import { AccountType } from '@prisma/client';
import { ChartOfAccountsService } from '../invoices/chart-of-accounts.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chartOfAccounts: ChartOfAccountsService,
  ) {}

  async stats() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 13);

    const [
      inquiries,
      newInquiries,
      won,
      activePipeline,
      services,
      publishedServices,
      projects,
      publishedProjects,
      featuredProjects,
      posts,
      publishedPosts,
      team,
      teamTotal,
      testimonials,
      testimonialTotal,
      recentInquiries,
      windowRows,
      byStatus,
      topServices,
      accounts,
    ] = await Promise.all([
      this.prisma.inquiry.count(),
      this.prisma.inquiry.count({ where: { status: 'NEW' } }),
      this.prisma.inquiry.count({ where: { status: 'WON' } }),
      this.prisma.inquiry.count({ where: { status: { in: ['CONTACTED', 'QUALIFIED'] } } }),
      this.prisma.service.count(),
      this.prisma.service.count({ where: { published: true } }),
      this.prisma.project.count(),
      this.prisma.project.count({ where: { published: true } }),
      this.prisma.project.count({ where: { featured: true, published: true } }),
      this.prisma.post.count(),
      this.prisma.post.count({ where: { published: true } }),
      this.prisma.teamMember.count({ where: { published: true } }),
      this.prisma.teamMember.count(),
      this.prisma.testimonial.count({ where: { published: true } }),
      this.prisma.testimonial.count(),
      this.prisma.inquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          name: true,
          email: true,
          company: true,
          service: true,
          status: true,
          createdAt: true,
        },
      }),
      this.prisma.inquiry.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      }),
      this.prisma.inquiry.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.inquiry.groupBy({
        by: ['service'],
        where: { service: { not: null } },
        _count: { _all: true },
        orderBy: { _count: { service: 'desc' } },
        take: 5,
      }),
      this.chartOfAccounts.findAll(),
    ]);

    const accountBalances: Record<AccountType, number> = {
      [AccountType.ASSET]: 0,
      [AccountType.LIABILITY]: 0,
      [AccountType.EQUITY]: 0,
      [AccountType.REVENUE]: 0,
      [AccountType.EXPENSE]: 0,
    };
    for (const account of accounts) accountBalances[account.type] += account.balanceMinor;

    const series = Array.from({ length: 14 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      const key = day.toISOString().slice(0, 10);
      const count = windowRows.filter((row) => row.createdAt.toISOString().slice(0, 10) === key).length;
      return {
        date: key,
        label: day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        count,
      };
    });

    const statusCounts: Record<string, number> = { NEW: 0, CONTACTED: 0, QUALIFIED: 0, WON: 0, LOST: 0 };
    for (const row of byStatus) statusCounts[row.status] = row._count._all;

    return {
      totals: {
        inquiries,
        newInquiries,
        won,
        activePipeline,
        services,
        publishedServices,
        projects,
        publishedProjects,
        featuredProjects,
        posts,
        publishedPosts,
        drafts: posts - publishedPosts,
        team,
        teamTotal,
        testimonials,
        testimonialTotal,
      },
      accountSummary: {
        total: accounts.length,
        active: accounts.filter((account) => account.active).length,
        balances: accountBalances,
      },
      statusCounts,
      series,
      recentInquiries,
      topServices: topServices.map((row) => ({
        service: row.service ?? 'General enquiry',
        count: row._count._all,
      })),
    };
  }
}
