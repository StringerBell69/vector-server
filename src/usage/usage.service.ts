import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsageStatsDto, UsageRecordDto } from './dto/usage-stats.dto';

@Injectable()
export class UsageService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(days: number = 30): Promise<UsageStatsDto> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const records = await this.prisma.usage.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
    });

    const totalRequests = records.length;
    const successfulRequests = records.filter(r => r.status === 'success').length;
    const totalTokens = records.reduce((sum, r) => sum + r.tokensUsed, 0);
    const totalChunks = records.reduce((sum, r) => sum + r.chunksCount, 0);

    const byProvider: Record<string, number> = {};
    const byModel: Record<string, number> = {};

    records.forEach(record => {
      byProvider[record.provider] = (byProvider[record.provider] || 0) + 1;
      byModel[record.model] = (byModel[record.model] || 0) + 1;
    });

    return {
      totalRequests,
      totalTokens,
      totalChunks,
      successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
      byProvider,
      byModel,
    };
  }

  async getRecords(limit: number = 100): Promise<UsageRecordDto[]> {
    return this.prisma.usage.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }
}
