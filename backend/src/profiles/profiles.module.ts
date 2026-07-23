import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ProfilesRepository } from './profiles.repository';

@Module({
  controllers: [ProfilesController],
  providers: [ProfilesService, ProfilesRepository],
  exports: [ProfilesService],
  imports: [PrismaModule],
})
export class ProfilesModule {}