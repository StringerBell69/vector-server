export interface IVectorProvider {
  uploadVectors(indexName: string, embeddings: number[][], texts: string[]): Promise<void>;
}
