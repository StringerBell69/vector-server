import { Injectable, Logger, NotImplementedException, BadRequestException } from '@nestjs/common';
import { IVectorProvider } from './vector-provider.interface';
import { UpstashCredentials, PineconeCredentials } from '../dto/upload-embeddings.dto';

@Injectable()
export class PineconeProvider implements IVectorProvider {
  private readonly logger = new Logger(PineconeProvider.name);

  async uploadVectors(
    indexName: string,
    embeddings: number[][],
    texts: string[],
    credentials: UpstashCredentials | PineconeCredentials
  ): Promise<void> {
    if (!('apiKey' in credentials && 'environment' in credentials)) {
      throw new BadRequestException('Invalid credentials for Pinecone provider');
    }

    const pineconeCreds = credentials as PineconeCredentials;

    // TODO: Implement Pinecone integration using pineconeCreds.apiKey and pineconeCreds.environment
    this.logger.warn('Pinecone provider not fully implemented yet');
    throw new NotImplementedException('Pinecone provider is not yet implemented');
  }
}
