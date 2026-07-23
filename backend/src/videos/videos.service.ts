import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { VideosRepository } from './videos.repository';
import { Prisma, SYSTEM_MODE } from '@prisma/client';
import { parseCsvBuffer } from './videos.utils';

const REQUIRED_COLUMNS = ['title'];
const MAX_ROWS = 500;
@Injectable()
export class VideosService {
  constructor(private readonly videosRepository: VideosRepository) {}

  async bulkDelete(topicIds: string[]) {
    if (!Array.isArray(topicIds) || topicIds.length === 0) {
      throw new BadRequestException('No topic IDs provided for deletion');
    }

    // remove duplicates
    const uniqueTopicIds = [...new Set(topicIds)];

    const deleteResult = await this.videosRepository.deleteMany({
      id: {
        in: uniqueTopicIds,
      },
    });

    if (deleteResult.count === 0) {
      throw new NotFoundException('No matching topics found for deletion');
    }

    return {
      message: 'Bulk delete complete',
      requestedCount: uniqueTopicIds.length,
      deletedCount: deleteResult.count,
    };
  }

  async getTopics({
    where,
    page = 1,
    pageSize = 10,
    select,
    orderBy,
  }: {
    where?: Prisma.VideosMetadataWhereInput;
    page?: number;
    pageSize?: number;
    select?: Prisma.VideosMetadataSelect;
    orderBy?:
      | Prisma.VideosMetadataOrderByWithRelationInput
      | Prisma.VideosMetadataOrderByWithRelationInput[];
  }) {
    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const topics = await this.videosRepository.find({
      where,
      take,
      skip,
      orderBy,
      select,
    });
    const total = await this.videosRepository.count({ where });
    const hasMore = skip + take < total;

    return {
      topics,
      total,
      page,
      pageSize,
      hasMore,
    };
  }

  async getTopicByIds(topicIds: string[]) {
    const topics = await this.videosRepository.find({
      where: {
        id: {
          in: topicIds,
        },
      },
    });

    return topics;
  }

  async createTopic(data: Prisma.VideosMetadataCreateInput) {
    return this.videosRepository.create(data);
  }

  async deleteTopic(where: Prisma.VideosMetadataWhereUniqueInput) {
    return this.videosRepository.delete(where);
  }

  async bulkUploadFromCsv(buffer: Buffer, mode: SYSTEM_MODE) {
    const rows = await parseCsvBuffer(buffer);

    if (rows.length === 0) {
      throw new BadRequestException('CSV file is empty');
    }

    if (rows.length > MAX_ROWS) {
      throw new BadRequestException(
        `Maximum ${MAX_ROWS} rows allowed per upload`,
      );
    }

    // Normalize only CSV headers
    const normalizedHeaderMap = Object.keys(rows[0]).reduce(
      (acc, key) => {
        acc[key.trim().toLowerCase()] = key;
        return acc;
      },
      {} as Record<string, string>,
    );

    const headers = Object.keys(normalizedHeaderMap);

    const missingColumns = REQUIRED_COLUMNS.filter(
      (col) => !headers.includes(col.toLowerCase()),
    );

    if (missingColumns.length > 0) {
      throw new BadRequestException(
        `Missing required columns: ${missingColumns.join(', ')}`,
      );
    }

    const toInsert: { title: string; type: SYSTEM_MODE }[] = [];
    const failures = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 2; // +2 accounts for header row and 0-index

      // Access actual CSV column using normalized key
      const titleKey = normalizedHeaderMap['title'];
      const title = row[titleKey]?.trim();

      if (!title) {
        failures.push({
          row: rowNumber,
          title,
          reason: 'Title is required',
        });
        continue;
      }

      if (title.length > 200) {
        failures.push({
          row: rowNumber,
          title,
          reason: 'Title exceeds 200 characters',
        });
        continue;
      }

      toInsert.push({ title, type: mode });
    }

    // If any row fails validation, do not insert anything
    if (failures.length > 0) {
      throw new BadRequestException({
        message: 'CSV validation failed',
        failedCount: failures.length,
        failures,
      });
    }

    // Bulk insert valid rows
    await this.videosRepository.createMany(toInsert);

    return {
      message: 'Bulk upload complete',
      successCount: toInsert.length,
      failedCount: 0,
      failures: [],
    };
  }
}
