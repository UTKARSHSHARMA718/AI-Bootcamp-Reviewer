import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { ProfilesService } from 'src/profiles/profiles.service';
import { SessionsService } from 'src/sessions/sessions.service';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly userProfilesService: ProfilesService,
    private readonly sessionsService: SessionsService,
    private readonly profilesService: ProfilesService,
  ) {}

  async getUsersAnalytics() {
    const totalUsers = await this.usersService.getUserCount({
      where: {
        role: Role.USER,
      },
    });

    const { users } = await this.usersService.getUsers({
      where: {
        role: Role.USER,
      },
      include: {
        _count: {
          select: {
            sessions: true,
          },
        },
      },
    });

    // users with < 5 sessions
    const usersWithSomeSessions = users.filter(
      (user) => user._count.sessions < 5,
    ).length;

    const maxSessions = parseInt(process.env.MAX_SESSION_COUNT);

    // users who completed all sessions
    const userCompletedAllSessions = users.filter(
      (user) => user._count.sessions === maxSessions,
    ).length;

    const { profiles } = await this.profilesService.getAll({
      page: 1,
      perPage: 1000,
    });

    const updatedProfiles = await Promise.all(
      profiles.map(async (profile) => {
        const count = await this.userProfilesService.getProfileUserCount(
          profile.id,
        );

        return { profile, count };
      }),
    );

    return {
      totalUsers,
      userCompletedAllSessions,
      profiles: updatedProfiles,
      usersWithSomeSessions,
    };
  }

  async getSessionAnalytics() {
    const totalSessions = await this.sessionsService.getSessionsCount({
      where: {},
    });

    const passedSessions = await this.sessionsService.getSessionsCount({
      where: {
        report: {
          overAllResult: true,
        },
      },
    });

    function transformSessionData(data) {
      return data.map((item) => {
        const date = new Date(item.date);

        const formattedDate = date.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
        });

        return {
          date: formattedDate,
          count: item.totalSessions,
        };
      });
    }

    const last30DaysSessionsWithDate =
      await this.sessionsService.getSessionGroupByDate();

    return {
      totalSessions,
      passedSessions,
      failedSessions: totalSessions - passedSessions,
      last30DaysSessionsWithDate: transformSessionData(
        last30DaysSessionsWithDate,
      ),
    };
  }

  async getCostAnalytics() {
    const callCostResult = await this.sessionsService.getSessionsAggregate({
      where: {
        status: 'COMPLETED',
      },
      _sum: {
        callCost: true,
      },
      _count: {
        id: true,
      },
    });

    const evaluationCostResult =
      await this.sessionsService.getSessionsAggregate({
        where: {
          status: 'COMPLETED',
        },
        _sum: {
          evaluationCost: true,
        },
        _count: {
          id: true,
        },
      });

    const totalCallCost = (callCostResult._sum.callCost ?? 0) / 1000;
    const averageCallCost =
      totalCallCost / ((callCostResult as any)._count.id || 1);
    const totalEvaluationCost =
      (evaluationCostResult._sum.evaluationCost ?? 0) / 1000;
    const averageEvaluationCost =
      totalEvaluationCost / ((evaluationCostResult as any)._count.id || 1);
    const totalCost = totalCallCost + totalEvaluationCost;
    const averageTotalCost =
      totalCost / ((callCostResult as any)._count.id || 1);

    return {
      totalCallCost,
      averageCallCost,
      totalEvaluationCost,
      averageEvaluationCost,
      totalCost,
      averageTotalCost,
    };
  }
}
