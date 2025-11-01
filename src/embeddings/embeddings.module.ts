import { Module } from '@nestjs/common';
import { EmbeddingsController } from './embeddings.controller';
import { EmbeddingsService } from './embeddings.service';
import { FileService } from './services/file.service';
import { EmbeddingModelService } from './services/embedding-model.service';
import { VectorProviderFactory } from './providers/vector-provider.factory';
import { UpstashProvider } from './providers/upstash.provider';
import { PineconeProvider } from './providers/pinecone.provider';

@Module({
  controllers: [EmbeddingsController],
  providers: [
    EmbeddingsService,
    FileService,
    EmbeddingModelService,
    VectorProviderFactory,
    UpstashProvider,
    PineconeProvider,
  ],
})
export class EmbeddingsModule {}
