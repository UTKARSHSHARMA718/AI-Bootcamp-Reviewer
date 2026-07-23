import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { VideosService } from './videos.service';
import { CreateTopicDto } from './dtos/CreateTopic.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Public } from 'src/auth/decorators/public.decorator';
import { BulkUploadPdfDto } from './dtos/bulk-upload-pdf.dto';
import { BulkDeleteDto } from './dtos/bulk-delete-dto';

@Controller('topics')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Post()
  @UsePipes(new ValidationPipe({ transform: true }))
  async addTopic(@Body() body: CreateTopicDto) {
    return this.videosService.createTopic(body);
  }

  @Delete('bulk')
  @UsePipes(new ValidationPipe({ transform: true }))
  async multiDelete(@Body() body: BulkDeleteDto) {
    const { topicIds } = body;
    return this.videosService.bulkDelete(topicIds);
  }

  @Public()
  @Post('bulk-upload')
  @UsePipes(new ValidationPipe({ transform: true }))
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(), //NOSONAR
      limits: {
        fileSize: 2 * 1024 * 1024, // 2 MB
        files: 1,
      },
      fileFilter: (req, file, cb) => {
        if (!file.originalname.toLowerCase().endsWith('.csv')) {
          return cb(
            new BadRequestException('Only CSV files are allowed'),
            false,
          );
        }

        cb(null, true);
      },
    }),
  )
  async bulkUpload(
    @UploadedFile() file: Express.Multer.File,
    @Query() query: BulkUploadPdfDto,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.videosService.bulkUploadFromCsv(file.buffer, query.mode);
  }
}
