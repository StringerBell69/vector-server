import { Injectable } from '@nestjs/common';
import { VectorProvider } from '../dto/upload-embeddings.dto';
import { IVectorProvider } from './vector-provider.interface';
import { UpstashProvider } from './upstash.provider';
import { PineconeProvider } from './pinecone.provider';

@Injectable()
export class VectorProviderFactory {
  constructor(
    private readonly upstashProvider: UpstashProvider,
    private readonly pineconeProvider: PineconeProvider,
  ) {}

  getProvider(provider: VectorProvider): IVectorProvider {
    switch (provider) {
      case VectorProvider.UPSTASH:
        return this.upstashProvider;
      case VectorProvider.PINECONE:
        return this.pineconeProvider;
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }
}
