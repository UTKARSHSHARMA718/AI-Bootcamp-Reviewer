import { Module } from '@nestjs/common';
import { VideosService } from './videos.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { VideosRepository } from './videos.repository';
import { VideosController } from './videos.controller';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  providers: [VideosService, VideosRepository],
  exports: [VideosService],
  imports: [PrismaModule, MulterModule.register()],
  controllers: [VideosController]
})
export class VideosModule {}
