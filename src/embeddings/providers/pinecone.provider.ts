import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { IVectorProvider } from './vector-provider.interface';

@Injectable()
export class PineconeProvider implements IVectorProvider {
  private readonly logger = new Logger(PineconeProvider.name);

  async uploadVectors(indexName: string, embeddings: number[][], texts: string[]): Promise<void> {
    this.logger.warn('Pinecone provider not fully implemented yet');
    throw new NotImplementedException('Pinecone provider is not yet implemented');
  }
}
