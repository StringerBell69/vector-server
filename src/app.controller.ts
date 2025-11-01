import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Get API information and health status' })
  @ApiResponse({
    status: 200,
    description: 'Returns API information and available endpoints',
  })
  getHello(): object {
    return this.appService.getHello();
  }
}
