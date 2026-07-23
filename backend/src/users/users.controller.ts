import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { GetUsersDto } from './dtos/get-users.dto';
import { Role } from '@prisma/client';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UpdateUserDto } from './dtos/update-users.dto';

@Roles(Role.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/:id')
  async getUserDetails(@Param('id') userId: string) {
    return this.usersService.getUserDetails({
      id: userId,
    });
  }

  @Get('')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  )
  async getUsers(@Query() query: GetUsersDto) {
    const { users, total } = await this.usersService.getUsers({
      where: {
        role: {
          in: [Role.USER],
        },
      },
      include: {
        userProfiles: {
          select: {
            profile: true,
          },
        },
      },
      page: query.page,
      pageSize: query.pageSize,
      orderBy: {
        createdAt: 'desc',
      },
    });
    return { users, total, page: query.page, pageSize: query.pageSize };
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser({ id });
  }

  @Put(':id')
  async updateUser(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.usersService.updateUserWithProfile(body, {
      id,
    });
  }

  @Get('profiles/list')
  async getUserProfiles() {
    const profiles = await this.usersService.getUserProfiles();
    return profiles;
  }
}
