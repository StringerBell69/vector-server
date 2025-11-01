import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApiKeyDto, ApiKeyResponseDto } from './dto/create-api-key.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class ApiKeysService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateApiKeyDto): Promise<ApiKeyResponseDto> {
    const key = `vek_${randomBytes(32).toString('hex')}`;

    return this.prisma.apiKey.create({
      data: {
        key,
        name: dto.name,
      },
    });
  }

  async findAll(): Promise<ApiKeyResponseDto[]> {
    return this.prisma.apiKey.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<ApiKeyResponseDto> {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { id },
    });

    if (!apiKey) {
      throw new NotFoundException('API key not found');
    }

    return apiKey;
  }

  async toggle(id: string): Promise<ApiKeyResponseDto> {
    const apiKey = await this.findOne(id);

    return this.prisma.apiKey.update({
      where: { id },
      data: { enabled: !apiKey.enabled },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.apiKey.delete({ where: { id } });
  }
}
