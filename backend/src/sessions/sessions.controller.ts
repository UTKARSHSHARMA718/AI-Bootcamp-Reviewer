import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { VideosService } from 'src/videos/videos.service';
import { GetTopicsDto } from './dtos/get-topics.dto';
import { StartBootcampSessionDto } from './dtos/start-bootcamp-session.dto';
import { SessionsService } from './sessions.service';
import { Request, Response } from 'express';
import { GetSessionDto } from './dtos/get-session.dto';
import { Public } from 'src/auth/decorators/public.decorator';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { join } from 'path';
import { createReadStream, existsSync } from 'fs';
import { GetUserSessionDto } from './dtos/get-user-session.dto';
import { GetSessionsDto } from './dtos/get-sessions.dto';

@Controller('sessions')
export class SessionsController {
  constructor(
    private readonly videosService: VideosService,
    private readonly sessionsService: SessionsService,
  ) {}

  @Roles(Role.USER, Role.ADMIN)
  @Get('/c/:sessionId')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  )
  async getSession(@Param() param: GetSessionDto) {
    const { sessionId } = param;
    return this.sessionsService.getSession(sessionId);
  }

  @Roles(Role.USER)
  @Get('candidate/:sessionId')
  async getCandidateSessionDetails(@Param() param: GetSessionDto) {
    const { sessionId } = param;
    return this.sessionsService.getCandidateSessionDetails(sessionId);
  }

  @Roles(Role.ADMIN)
  @Get('topics')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  )
  async getTopics(@Query() query: GetTopicsDto) {
    // ----------------------------------------
    // ADMIN FLOW
    // ----------------------------------------
    // Admin gets full control (sorted data, no restrictions)
    const t = await this.videosService.getTopics({
      page: query.page,
      pageSize: query.pageSize,
      where: {
        type: query.mode, // filter topics by mode
      },
      select: {
        id: true,
        title: true,
      },
      orderBy: [
        {
          createdAt: 'desc',
        },
        {
          id: 'desc',
        },
      ],
    });
    return t;
  }

  @Roles(Role.ADMIN)
  @Post('')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  )
  async createSession(@Body() body: StartBootcampSessionDto) {
    return this.sessionsService.createSession({
      videoIds: body.topicIds,
      candidateId: body.candidateId,
      mode: body.mode,
      isSelectAll: body.isSelectAll,
      profileId: body.profileId,
    });
  }

  // @Roles(Role.USER)
  // @Post('ai-training')
  // async startAiTrainingSession(@Req() req: Request) {
  //   const userId = req.user.userId;
  //   return this.sessionsService.createAiTrainingSession(userId);
  // }

  // @Roles(Role.USER)
  // @Get('history')
  // async getSessionsHistory(@Req() req: Request) {
  //   const userId = req.user.userId;
  //   return this.sessionsService.getSessionsHistory(userId);
  // }

  @Roles(Role.ADMIN, Role.USER)
  @Get('user/:userId')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async getSessionsByUserId(
    @Param('userId') userId: string,
    @Query() query: GetUserSessionDto,
  ) {
    return this.sessionsService.getSessionsByUserId(userId, query.mode);
  }

  @Delete('/:sessionId')
  @Roles(Role.ADMIN)
  async deleteSession(@Param('sessionId') sessionId: string) {
    return this.sessionsService.deleteSession(sessionId);
  }

  @Public()
  @Get('download/test-file')
  async getFile(@Res() res: Response) {
    const filePath = join(process.cwd(), 'files', 'SampleJPGImage_5mb.jpg');

    // Check if file exists first
    if (!existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="SampleJPGImage_5mb.jpg"',
      'Cache-Control': 'no-store',
    });

    const stream = createReadStream(filePath);

    // CRITICAL: Handle stream errors (prevents crash)
    stream.on('error', (err) => {
      console.error('Stream error:', err);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Error while reading file',
        });
      } else {
        res.end();
      }
    });

    // Optional: log when finished
    stream.on('end', () => {
      console.log('File sent successfully');
    });

    stream.pipe(res);
  }

  @Public()
  @Post('upload/test-file')
  async uploadFile(@Req() req: Request, @Res() res: Response) {
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
    });

    req.on('end', () => {
      res.set({
        'Cache-Control': 'no-store',
      });

      return res.status(200).json({
        message: 'Upload received',
        bytesReceived: totalBytes,
      });
    });

    req.on('error', () => {
      return res.status(500).json({
        message: 'Upload failed',
      });
    });
  }

  @Get('')
  @Roles(Role.USER)
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  )
  async getAllSessions(@Query() query: GetSessionsDto, @Req() req: Request) {
    const user = req.user;
    return this.sessionsService.getSessions(
      {
        type: query.mode ?? undefined,
        userId: user.userId,
        status: query.status ?? undefined,
      },
      {
        select: {
          id: true,
          type: true,
          createdAt: true,
          profileId: true,
        },
      },
    );
  }
}
