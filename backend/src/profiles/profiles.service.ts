import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EvaluationCriteria, Prisma } from '@prisma/client';
import { GetProfilesDto } from './dtos/get-profiles.dto';
import { ProfilesRepository } from './profiles.repository';

@Injectable()
export class ProfilesService {
  constructor(
    private readonly profilesRepository: ProfilesRepository,
  ) {}

  async create(data: Prisma.ProfilesCreateInput) {
    return this.profilesRepository.create(data);
  }

  async getAll(payload: GetProfilesDto) {
    const { page = 1, perPage = 10 } = payload;

    const skip = (page - 1) * perPage;
    const take = perPage;

    const { items, total: totalProfiles } =
      await this.profilesRepository.findMany(
        {},
        {
          skip,
          take,
        },
      );
    return { profiles: items, total: totalProfiles };
  }

  async getById(id: string) {
    return this.ensureExists(id);
  }

  async update(id: string, data: Prisma.ProfilesUpdateInput) {
    await this.ensureExists(id);

    return this.profilesRepository.update({ id }, data);
  }

  async delete(id: string) {
    await this.ensureExists(id);
    const userCount = await this.profilesRepository.countUsersByProfileId(id);

    if (userCount > 0) {
      throw new BadRequestException(
        'Cannot delete profile with associated users. Please reassign or delete the users first.',
      );
    }

    return this.profilesRepository.delete({ id });
  }

  async getEvaluationCriteria() {
    const keys = Object.keys(EvaluationCriteria);
    return {
      criteria: keys.map((key) => ({
        label: key,
      })),
    };
  }

  async getProfileUserCount(id: string) {
    await this.ensureExists(id);

    const count = await this.profilesRepository.countUsersByProfileId(id);
    return { userCount: count };
  }

  private async ensureExists(id: string) {
    const profile = await this.profilesRepository.findUnique({
      id,
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
  }
}
