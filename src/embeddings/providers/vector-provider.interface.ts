import { UpstashCredentials, PineconeCredentials } from '../dto/upload-embeddings.dto';

export interface IVectorProvider {
  uploadVectors(
    indexName: string,
    embeddings: number[][],
    texts: string[],
    credentials: UpstashCredentials | PineconeCredentials
  ): Promise<void>;
}
