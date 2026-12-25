import { Module } from '@nestjs/common';
import { WriterApplicationsController } from './writer-applications.controller.js';
import { WriterApplicationsService } from './writer-applications.service.js';

@Module({
  controllers: [WriterApplicationsController],
  providers: [WriterApplicationsService],
  exports: [WriterApplicationsService],
})
export class WriterApplicationsModule {}
