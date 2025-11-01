import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { Index } from '@upstash/vector';
import { IVectorProvider } from './vector-provider.interface';
import { UpstashCredentials, PineconeCredentials } from '../dto/upload-embeddings.dto';

@Injectable()
export class UpstashProvider implements IVectorProvider {
  private readonly logger = new Logger(UpstashProvider.name);

  async uploadVectors(
    indexName: string,
    embeddings: number[][],
    texts: string[],
    credentials: UpstashCredentials | PineconeCredentials
  ): Promise<void> {
    if (!('url' in credentials && 'token' in credentials)) {
      throw new BadRequestException('Invalid credentials for Upstash provider');
    }

    const upstashCreds = credentials as UpstashCredentials;
    const index = new Index({
      url: upstashCreds.url,
      token: upstashCreds.token,
    });

    const vectors = embeddings.map((embedding, i) => ({
      id: `${indexName}-${Date.now()}-${i}`,
      vector: embedding,
      metadata: {
        text: texts[i],
        index: indexName,
        timestamp: Date.now(),
      },
    }));

    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await index.upsert(batch);
      this.logger.log(`Uploaded batch ${i / batchSize + 1} (${batch.length} vectors)`);
    }
  }
}
