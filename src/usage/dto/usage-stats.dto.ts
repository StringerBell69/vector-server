import { ApiProperty } from '@nestjs/swagger';

export class UsageStatsDto {
  @ApiProperty()
  totalRequests: number;

  @ApiProperty()
  totalTokens: number;

  @ApiProperty()
  totalChunks: number;

  @ApiProperty()
  successRate: number;

  @ApiProperty()
  byProvider: Record<string, number>;

  @ApiProperty()
  byModel: Record<string, number>;
}

export class UsageRecordDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  endpoint: string;

  @ApiProperty()
  tokensUsed: number;

  @ApiProperty()
  chunksCount: number;

  @ApiProperty()
  provider: string;

  @ApiProperty()
  model: string;

  @ApiProperty()
  fileUrl: string;

  @ApiProperty()
  status: string;

  @ApiProperty({ required: false, nullable: true })
  errorMessage: string | null;

  @ApiProperty()
  createdAt: Date;
}
