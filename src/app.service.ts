import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): object {
    return {
      message: 'Vector Embedding Server API',
      version: '1.0',
      status: 'running',
      endpoints: {
        swagger: '/api',
        embeddings: '/embeddings',
        apiKeys: '/api-keys',
        usage: '/usage',
      },
      description: 'API for creating and uploading vector embeddings from files to various vector databases',
    };
  }
}
