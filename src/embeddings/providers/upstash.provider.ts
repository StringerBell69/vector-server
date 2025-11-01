import { Injectable, Logger } from '@nestjs/common';
import { Index } from '@upstash/vector';
import { IVectorProvider } from './vector-provider.interface';

@Injectable()
export class UpstashProvider implements IVectorProvider {
  private readonly logger = new Logger(UpstashProvider.name);

  async uploadVectors(indexName: string, embeddings: number[][], texts: string[]): Promise<void> {
    const index = new Index({
      url: process.env.UPSTASH_VECTOR_URL,
      token: process.env.UPSTASH_VECTOR_TOKEN,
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
