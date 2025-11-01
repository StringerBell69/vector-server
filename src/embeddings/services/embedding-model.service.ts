import { Injectable, Logger } from '@nestjs/common';
import { EmbeddingModel } from '../dto/upload-embeddings.dto';
import { loadTransformers } from './transformers-loader';

@Injectable()
export class EmbeddingModelService {
  private readonly logger = new Logger(EmbeddingModelService.name);
  private model: any;
  private currentModel: string;
  private pipeline: any;

  async loadModel(modelName: EmbeddingModel = EmbeddingModel.BGE_BASE): Promise<void> {
    if (this.model && this.currentModel === modelName) {
      return;
    }

    if (!this.pipeline) {
      try {
        const transformers = await loadTransformers();
        this.pipeline = transformers.pipeline;
        this.logger.log('Transformers library loaded');
      } catch (error) {
        this.logger.error(`Failed to load transformers: ${error.message}`);
        throw error;
      }
    }

    // Convert model name to Xenova format for local usage
    const xenovaModelMap: Record<string, string> = {
      'BAAI/bge-large-en-v1.5': 'Xenova/bge-large-en-v1.5',
      'BAAI/bge-base-en-v1.5': 'Xenova/bge-base-en-v1.5',
      'BAAI/bge-small-en-v1.5': 'Xenova/bge-small-en-v1.5',
      'sentence-transformers/all-MiniLM-L6-v2': 'Xenova/all-MiniLM-L6-v2',
      'BAAI/bge-m3': 'Xenova/bge-m3',
    };

    const xenovaModel = xenovaModelMap[modelName] || modelName;

    this.logger.log(`Loading model: ${xenovaModel}`);
    this.model = await this.pipeline('feature-extraction', xenovaModel);
    this.currentModel = modelName;
    this.logger.log(`Model loaded: ${modelName}`);
  }

  async createEmbeddings(texts: string[]): Promise<number[][]> {
    if (!this.model) {
      await this.loadModel();
    }

    const embeddings: number[][] = [];

    for (const text of texts) {
      const output = await this.model(text, { 
        pooling: 'mean', 
        normalize: true 
      });
      
      const embedding = Array.from(output.data) as number[];
      
      this.logger.log(`Generated embedding with ${embedding.length} dimensions`);
      embeddings.push(embedding);
    }

    return embeddings;
  }
}
