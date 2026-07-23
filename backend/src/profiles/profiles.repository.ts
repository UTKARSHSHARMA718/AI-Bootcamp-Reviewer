import { Injectable } from '@nestjs/common';
import { Prisma, Profiles } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProfilesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.ProfilesCreateInput): Promise<Profiles> {
    return this.prisma.profiles.create({
      data,
    });
  }

  async findUnique(
    where: Prisma.ProfilesWhereUniqueInput,
  ): Promise<Profiles | null> {
    return this.prisma.profiles.findUnique({
      where,
    });
  }

  async findMany(
    where: Prisma.ProfilesWhereInput = {},
    options?: {
      skip?: number;
      take?: number;
      include?: Prisma.ProfilesInclude;
    },
  ) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.profiles.findMany({
        where,
        skip: options?.skip,
        take: options?.take,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.profiles.count({ where }),
    ]);

    return { items, total };
  }

  async update(
    where: Prisma.ProfilesWhereUniqueInput,
    data: Prisma.ProfilesUpdateInput,
  ): Promise<Profiles> {
    return this.prisma.profiles.update({
      where,
      data,
    });
  }

  async countUsersByProfileId(profileId: string): Promise<number> {
    const result = await this.prisma.userProfiles.aggregate({
      where: {
        profileId,
      },
      _count: {
        userId: true,
      },
    });

    return result._count.userId;
  }

  async delete(where: Prisma.ProfilesWhereUniqueInput): Promise<Profiles> {
    return this.prisma.profiles.delete({
      where,
    });
  }
}
