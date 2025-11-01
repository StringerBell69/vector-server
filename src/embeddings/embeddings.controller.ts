import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity } from '@nestjs/swagger';
import { EmbeddingsService } from './embeddings.service';
import { UploadEmbeddingsDto, UploadResponseDto } from './dto/upload-embeddings.dto';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

@ApiTags('embeddings')
@Controller('embeddings')
@UseGuards(ApiKeyGuard)
@ApiSecurity('api-key')
export class EmbeddingsController {
  constructor(private readonly embeddingsService: EmbeddingsService) {}

  @Post('upload')
  @ApiOperation({
    summary: 'Upload file embeddings to vector database',
    description: 'Downloads a file, chunks it, creates embeddings, and uploads to the specified vector provider',
  })
  @ApiResponse({
    status: 201,
    description: 'Embeddings successfully uploaded',
    type: UploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid API key' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async uploadEmbeddings(@Body() dto: UploadEmbeddingsDto): Promise<UploadResponseDto> {
    return this.embeddingsService.processAndUpload(dto);
  }
}
