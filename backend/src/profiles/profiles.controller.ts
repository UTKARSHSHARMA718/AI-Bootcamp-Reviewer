import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { CreateProfileDto } from './dtos/create-profiles.dto';
import { GetProfilesDto } from './dtos/get-profiles.dto';
import { UpdateProfileDto } from './dtos/update-profiles.dto';
import { Public } from 'src/auth/decorators/public.decorator';

@Public()
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async create(@Body() body: CreateProfileDto) {
    return this.profilesService.create(body);
  }

  @Get()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  )
  async getProfiles(@Query() query: GetProfilesDto) {
    return this.profilesService.getAll(query);
  }

  @Get('evaluation-criteria')
  async getEvaluationCriteria() {
    return this.profilesService.getEvaluationCriteria();
  }

  @Put(':id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async update(@Param('id') id: string, @Body() body: UpdateProfileDto) {
    return this.profilesService.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.profilesService.delete(id);
  }
}