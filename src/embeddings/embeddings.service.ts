import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FileService } from './services/file.service';
import { EmbeddingModelService } from './services/embedding-model.service';
import { VectorProviderFactory } from './providers/vector-provider.factory';
import { EmbeddingModel, UploadEmbeddingsDto, UploadResponseDto } from './dto/upload-embeddings.dto';

@Injectable()
export class EmbeddingsService {
  private readonly logger = new Logger(EmbeddingsService.name);
  private systemApiKeyId: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FileService,
    private readonly embeddingModel: EmbeddingModelService,
    private readonly providerFactory: VectorProviderFactory,
  ) {
    this.initializeSystemApiKey();
  }

  private async initializeSystemApiKey() {
    try {
      let systemKey = await this.prisma.apiKey.findFirst({
        where: { name: 'System' },
      });

      if (!systemKey) {
        systemKey = await this.prisma.apiKey.create({
          data: {
            key: 'system_internal_key',
            name: 'System',
            enabled: true,
          },
        });
        this.logger.log('Created system API key');
      }

      this.systemApiKeyId = systemKey.id;
    } catch (error) {
      this.logger.error('Failed to initialize system API key', error);
    }
  }

  async processAndUpload(dto: UploadEmbeddingsDto): Promise<UploadResponseDto> {
    const startTime = Date.now();
    let usageId: string;

    // Ensure system key exists
    if (!this.systemApiKeyId) {
      await this.initializeSystemApiKey();
    }

    try {
      this.logger.log(`Processing file: ${dto.fileUrl}`);

      const text = await this.fileService.downloadAndExtractText(dto.fileUrl);
      this.logger.log(`Extracted ${text.length} characters from file`);

      const chunks = this.fileService.chunkText(text, dto.chunkSize, dto.chunkOverlap);
      this.logger.log(`Created ${chunks.length} chunks`);

      await this.embeddingModel.loadModel(dto.model);

      const embeddings = await this.embeddingModel.createEmbeddings(chunks);
      this.logger.log(`Generated ${embeddings.length} embeddings with dimension ${embeddings[0]?.length || 0}`);

      const provider = this.providerFactory.getProvider(dto.provider);

      await provider.uploadVectors(dto.indexName, embeddings, chunks, dto.credentials);
      this.logger.log(`Uploaded vectors to ${dto.provider}`);

      const tokensUsed = chunks.reduce((sum, chunk) => sum + Math.ceil(chunk.length / 4), 0);

      const usage = await this.prisma.usage.create({
        data: {
          apiKeyId: this.systemApiKeyId,
          endpoint: '/embeddings/upload',
          tokensUsed,
          chunksCount: chunks.length,
          provider: dto.provider,
          model: dto.model ?? EmbeddingModel.BGE_BASE,
          fileUrl: dto.fileUrl,
          status: 'success',
        },
      });

      usageId = usage.id;

      const duration = Date.now() - startTime;
      this.logger.log(`Processing completed in ${duration}ms`);

      return {
        success: true,
        message: 'Embeddings uploaded successfully',
        chunksProcessed: chunks.length,
        tokensUsed,
        usageId,
      };
    } catch (error) {
      this.logger.error(`Error processing embeddings: ${error.message}`, error.stack);

      try {
        await this.prisma.usage.create({
          data: {
            apiKeyId: this.systemApiKeyId,
            endpoint: '/embeddings/upload',
            tokensUsed: 0,
            chunksCount: 0,
            provider: dto.provider,
            model: dto.model ?? EmbeddingModel.BGE_BASE,
            fileUrl: dto.fileUrl,
            status: 'error',
            errorMessage: error.message,
          },
        });
      } catch (dbError) {
        this.logger.error('Failed to log error usage', dbError);
      }

      throw error;
    }
  }
}
