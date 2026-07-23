import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CandidateProfile,
  DeveloperSubProfile,
  Prisma,
  Role,
} from '@prisma/client';
import { UserRepository } from './user.repository';
import { RegisterUserDto } from 'src/auth/dto/resgiter.dto';
import { RegisterAdminDto } from 'src/auth/dto/register-admin.dto';
import { UpdateUserDto } from './dtos/update-users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async validateUserId(userId: string) {
    if (!userId) {
      throw new BadRequestException('User ID is required!');
    }
    const user = await this.userRepository.findUnique({
      where: {
        id: userId,
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  async getUserCount({
    where,
    orderBy,
  }: {
    where?: Prisma.UsersWhereInput;
    orderBy?: Prisma.UsersOrderByWithRelationInput;
  }) {
    return this.userRepository.count({ where, orderBy });
  }

  async getUsers({
    where,
    orderBy,
    page = 1,
    pageSize = 10,
    include,
  }: {
    where?: Prisma.UsersWhereInput;
    orderBy?: Prisma.UsersOrderByWithRelationInput;
    page?: number;
    pageSize?: number;
    include?: Prisma.UsersInclude;
  }) {
    const skip = (page - 1) * pageSize;
    const take = pageSize;
    const [users, total] = await Promise.all([
      this.userRepository.find({
        where,
        skip,
        take,
        orderBy,
        include: include,
      }),
      this.userRepository.count({ where, orderBy }),
    ]);

    return { users, total };
  }

  async getUsersWithMetadata({
    where,
    orderBy,
    page = 1,
    pageSize = 10,
    include,
  }: {
    where?: Prisma.UsersWhereInput;
    orderBy?: Prisma.UsersOrderByWithRelationInput;
    page?: number;
    pageSize?: number;
    include?: Prisma.UsersInclude;
  }) {
    const { users, total } = await this.getUsers({
      where,
      orderBy,
      page,
      pageSize,
      include,
    });
    const updatedUsers = users.map((user: any) => {
      const completedSessions = user.sessions.filter(
        (session: any) => session.status === 'COMPLETED',
      );
      const inProgressSessions = user.sessions.filter(
        (session: any) => session.status === 'IN_PROGRESS',
      );
      const totalPassSession = completedSessions.filter(
        (session: any) => session.report?.overAllResult,
      ).length;

      const totalFailedSession = completedSessions.length - totalPassSession;
      return {
        ...user,
        sessions: undefined,
        totalPassSession,
        totalFailedSession,
        totalSessions: parseInt(process.env.MAX_SESSION_COUNT),
        totalInProgressSession: inProgressSessions?.length ?? 0,
      };
    });

    return { users: updatedUsers, total };
  }

  async getUniqueUser(
    where: Prisma.UsersWhereUniqueInput,
    { isPasswordIncluded = false }: { isPasswordIncluded?: boolean } = {},
  ) {
    return this.userRepository.findUnique({
      where,
      isPasswordIncluded,
      include: {
        userProfiles: {
          select: {
            profile: true,
          },
        },
      },
    });
  }

  async getUserDetails(where: Prisma.UsersWhereUniqueInput) {
    const user = await this.getUniqueUser(where);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async createUser(data: RegisterUserDto, password: string) {
    return this.userRepository.create({
      email: data.email,
      name: data.name,
      password: password,
      yoe: data.yoe,
      modes: data.modes,
      userProfiles: {
        create: data.profileIds.map((profileId) => ({
          profileId,
        })),
      },
    });
  }

  async createAdmin(data: RegisterAdminDto) {
    return this.userRepository.create({
      email: data.email,
      name: data.name,
      password: data.password,
      role: Role.ADMIN,
    });
  }

  async deleteUser(where: Prisma.UsersWhereUniqueInput) {
    const user = await this.getUniqueUser(where);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.userRepository.deleteUser(where);
  }

  async updateUser(
    data: Prisma.UsersUpdateInput,
    where: Prisma.UsersWhereUniqueInput,
  ) {
    const user = await this.getUniqueUser(where);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.userRepository.updateUser(data, where);
  }

  async updateUserWithProfile(
    data: UpdateUserDto,
    where: Prisma.UsersWhereUniqueInput,
  ) {
    const user = await this.getUniqueUser(where);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { profileIds, ...updateData } = data;

    return this.userRepository.updateUser(
      {
        ...updateData,
        userProfiles: {
          deleteMany: {}, // Delete existing profiles
          create: profileIds.map((profileId) => ({
            profileId,
          })), // Create new profiles
        },
      },
      where,
    );
  }

  async getUserProfiles() {
    const profiles = Object.values(CandidateProfile);
    const updatedProfiles = profiles.map((profile) => {
      return {
        name: profile,
        slug: profile,
      };
    });

    const deleloperProfiles = Object.values(DeveloperSubProfile);
    const updatedDeveloperProfiles = deleloperProfiles.map((profile) => {
      return {
        name: profile,
        slug: profile,
      };
    });

    return {
      candidateProfiles: updatedProfiles,
      developerProfiles: updatedDeveloperProfiles,
    };
  }
}
