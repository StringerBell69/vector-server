import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { UsageService } from './usage.service';
import { UsageStatsDto, UsageRecordDto } from './dto/usage-stats.dto';

@ApiTags('usage')
@Controller('usage')
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get usage statistics' })
  @ApiResponse({ status: 200, description: 'Usage statistics', type: UsageStatsDto })
  @ApiQuery({ name: 'days', required: false, description: 'Number of days to analyze (default: 30)' })
  getStats(@Query('days') days?: string): Promise<UsageStatsDto> {
    const daysNumber = days ? parseInt(days, 10) : 30;
    return this.usageService.getStats(daysNumber);
  }

  @Get('records')
  @ApiOperation({ summary: 'Get usage records' })
  @ApiResponse({ status: 200, description: 'List of usage records', type: [UsageRecordDto] })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of records to return (default: 100)' })
  getRecords(@Query('limit') limit?: string): Promise<UsageRecordDto[]> {
    const limitNumber = limit ? parseInt(limit, 10) : 100;
    return this.usageService.getRecords(limitNumber);
  }
}
