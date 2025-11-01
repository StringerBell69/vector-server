import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl, IsEnum, IsOptional, IsInt, Min, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export enum VectorProvider {
  UPSTASH = 'upstash',
  PINECONE = 'pinecone',
}

export class UpstashCredentials {
  @ApiProperty({
    description: 'Upstash Vector URL',
    example: 'https://your-index.upstash.io',
  })
  @IsUrl()
  url: string;

  @ApiProperty({
    description: 'Upstash Vector Token',
    example: 'your-token-here',
  })
  @IsString()
  token: string;
}

export class PineconeCredentials {
  @ApiProperty({
    description: 'Pinecone API Key',
    example: 'your-api-key-here',
  })
  @IsString()
  apiKey: string;

  @ApiProperty({
    description: 'Pinecone environment',
    example: 'us-east-1-aws',
  })
  @IsString()
  environment: string;
}

export enum EmbeddingModel {
  BGE_LARGE = 'BAAI/bge-large-en-v1.5',        // 1024d - Best quality for educational content
  BGE_BASE = 'BAAI/bge-base-en-v1.5',          // 768d - Best balance
  BGE_SMALL = 'BAAI/bge-small-en-v1.5',        // 384d - Fast and efficient
  MINILM = 'sentence-transformers/all-MiniLM-L6-v2',  // 384d - Very fast
  BGE_M3 = 'BAAI/bge-m3',                      // Multilingual support
}

export class UploadEmbeddingsDto {
  @ApiProperty({
    description: 'URL of the file to process',
    example: 'https://example.com/lecture-notes.pdf',
  })
  @IsUrl()
  fileUrl: string;

  @ApiProperty({
    description: 'Index name for the vector provider',
    example: 'cs101-lectures',
  })
  @IsString()
  indexName: string;

  @ApiProperty({
    description: 'Vector database provider',
    enum: VectorProvider,
    example: VectorProvider.UPSTASH,
  })
  @IsEnum(VectorProvider)
  provider: VectorProvider;

  @ApiProperty({
    description: 'Provider credentials (object type depends on provider)',
    oneOf: [
      { $ref: '#/components/schemas/UpstashCredentials' },
      { $ref: '#/components/schemas/PineconeCredentials' },
    ],
    example: { url: 'https://your-index.upstash.io', token: 'your-token-here' },
  })
  @IsObject()
  credentials: UpstashCredentials | PineconeCredentials;

  @ApiProperty({
    description: 'Embedding model to use',
    enum: EmbeddingModel,
    default: EmbeddingModel.BGE_BASE,
    required: false,
  })
  @IsEnum(EmbeddingModel)
  @IsOptional()
  model?: EmbeddingModel = EmbeddingModel.BGE_BASE;

  @ApiProperty({
    description: 'Chunk size in characters (recommended: 1000 for educational content)',
    default: 1000,
    required: false,
  })
  @IsInt()
  @Min(100)
  @IsOptional()
  chunkSize?: number = 1000;

  @ApiProperty({
    description: 'Overlap between chunks in characters',
    default: 150,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  chunkOverlap?: number = 150;
}

export class UploadResponseDto {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty()
  chunksProcessed: number;

  @ApiProperty()
  tokensUsed: number;

  @ApiProperty()
  usageId: string;
}
