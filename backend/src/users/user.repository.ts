import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async find({
    where,
    orderBy,
    skip = 0,
    take = 10,
    include,
  }: {
    where?: Prisma.UsersWhereInput;
    orderBy?: Prisma.UsersOrderByWithRelationInput;
    skip?: number;
    take?: number;
    include?: Prisma.UsersInclude;
  }) {
    return this.prisma.users.findMany({
      where,
      orderBy,
      skip,
      take,
      include,
      omit: { password: true },
    });
  }

  async count({
    where,
    orderBy,
  }: {
    where?: Prisma.UsersWhereInput;
    orderBy?: Prisma.UsersOrderByWithRelationInput;
  }) {
    return this.prisma.users.count({ where, orderBy });
  }

  async findUnique({
    where,
    isPasswordIncluded,
    include,
  }: {
    where: Prisma.UsersWhereUniqueInput;
    isPasswordIncluded?: boolean;
    include?: Prisma.UsersInclude;
  }) {
    return this.prisma.users.findUnique({
      where,
      include,
      omit: isPasswordIncluded ? undefined : { password: true },
    });
  }

  async create(data: Prisma.UsersCreateInput) {
    return this.prisma.users.create({ data });
  }

  async deleteUser(where: Prisma.UsersWhereUniqueInput) {
    return this.prisma.users.delete({ where });
  }

  async updateUser(
    data: Prisma.UsersUpdateInput,
    where: Prisma.UsersWhereUniqueInput,
  ) {
    return this.prisma.users.update({ data, where });
  }
}
