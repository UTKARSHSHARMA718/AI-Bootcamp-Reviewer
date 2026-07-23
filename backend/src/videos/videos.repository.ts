import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class VideosRepository {
  constructor(private readonly prisma: PrismaService) {}

  async find({
    where,
    take,
    skip,
    select,
    orderBy,
  }: {
    where?: Prisma.VideosMetadataWhereInput;
    take?: number;
    skip?: number;
    select?: Prisma.VideosMetadataSelect;
    orderBy?:
      | Prisma.VideosMetadataOrderByWithRelationInput
      | Prisma.VideosMetadataOrderByWithRelationInput[];
  }) {
    return this.prisma.videosMetadata.findMany({
      where,
      take,
      skip,
      orderBy,
      select,
    });
  }

  async count({ where }: { where?: Prisma.VideosMetadataWhereInput }) {
    return this.prisma.videosMetadata.count({
      where,
    });
  }

  async create(data: Prisma.VideosMetadataCreateInput) {
    return this.prisma.videosMetadata.create({ data });
  }

  async delete(where: Prisma.VideosMetadataWhereUniqueInput) {
    return this.prisma.videosMetadata.delete({ where });
  }

  async createMany(data: Prisma.VideosMetadataCreateManyInput[]) {
    return this.prisma.videosMetadata.createMany({ data });
  }

  async deleteMany(where: Prisma.VideosMetadataWhereInput) {
    return this.prisma.videosMetadata.deleteMany({ where });
  }
}
