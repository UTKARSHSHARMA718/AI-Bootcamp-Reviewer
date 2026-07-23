import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SessionsRepository } from './sessions.repository';

import { VideosService } from 'src/videos/videos.service';
import { InterviewEvaluator } from 'src/ai/evaluators/interview.evaluator';
import {
  Prisma,
  Profiles,
  Reports,
  Sessions,
  SessionStatus,
  SYSTEM_MODE,
} from '@prisma/client';
import { ReportsService } from 'src/reports/reports.service';
import { VapiMessage } from 'src/vapi/vapi.types';
import {
  GET_NEW_AGENT_PROMPT,
  getQuestionRules,
} from 'src/ai/prompts/bootcamp.prompt';
import { UsersService } from 'src/users/users.service';
import { formatTopics } from './utils/utils';
import { GET_AI_TRAINING_PROMPT } from 'src/ai/prompts/ai-training.prompts';
import { ProfilesService } from 'src/profiles/profiles.service';
import { Transcript, TranscriptRoleTypes } from 'src/common/types/common.types';

@Injectable()
export class SessionsService {
  private readonly MAX_SESSION_COUNT = parseInt(process.env.MAX_SESSION_COUNT);
  constructor(
    private readonly sessionsRepository: SessionsRepository,
    private readonly videosService: VideosService,
    private readonly evaluationService: InterviewEvaluator,
    private readonly reportsService: ReportsService,
    private readonly userService: UsersService,
    private readonly profilesService: ProfilesService,
  ) {}

  async validateSessionId(sessionId: string) {
    if (!sessionId) {
      throw new BadRequestException(
        'Session ID is required in prompt generation!',
      );
    }
    const session = await this.sessionsRepository.findUnique({
      id: sessionId,
    });
    if (!session) {
      throw new NotFoundException('Session not found');
    }
  }

  async getSessionsCount({ where }: { where: Prisma.SessionsWhereInput }) {
    return this.sessionsRepository.count({
      where,
    });
  }

  async getSessionGroupByDate() {
    return this.sessionsRepository.getSessionGroupByDate();
  }

  async getSessionsAggregate(params: {
    where?: Prisma.SessionsWhereInput;
    orderBy?: Prisma.SessionsOrderByWithRelationInput;
    cursor?: Prisma.SessionsWhereUniqueInput;
    take?: number;
    skip?: number;
    _sum?: Prisma.SessionsSumAggregateInputType;
    _avg?: Prisma.SessionsAvgAggregateInputType;
    _min?: Prisma.SessionsMinAggregateInputType;
    _max?: Prisma.SessionsMaxAggregateInputType;
    _count?: Prisma.SessionsCountAggregateInputType | true;
  }) {
    return this.sessionsRepository.aggregate(params);
  }

  async getSessions(
    where: Prisma.SessionsWhereInput,
    options?: {
      omit?: Prisma.SessionsOmit;
      include?: Prisma.SessionsInclude;
      select?: Prisma.SessionsSelect;
    },
  ) {
    const sessions = await this.sessionsRepository.find(where, {
      ...options,
    });
    return { sessions };
  }

  // May need to remove it
  async getTopicsStatus(topicsIds: string[], userId: string) {
    const reports = await this.reportsService.getReports({ userId });

    if (!reports.length) {
      return topicsIds.map((topicId) => ({
        id: topicId,
        covered: false,
        isPass: null,
      }));
    }

    const coveredTopics = new Set<string>();
    const passedTopics = new Set<string>();

    for (const report of reports) {
      // covered topics
      const evalutationTopics = report.topicEvaluations;
      evalutationTopics.forEach((evaluation) => {
        coveredTopics.add(evaluation.topicId);
        if (evaluation.passed) {
          passedTopics.add(evaluation.topicId);
        }
      });
    }

    return topicsIds.map((topicId) => ({
      id: topicId,
      covered: coveredTopics.has(topicId),
      isPass: coveredTopics.has(topicId) ? passedTopics.has(topicId) : null,
    }));
  }

  // Remove after FE changes
  async getSessionsByUserId_old(userId: string, mode?: SYSTEM_MODE) {
    /**
     * ---------------------------------------------------------
     * Base filter
     * ---------------------------------------------------------
     * Always filter by userId.
     * If mode is provided, also filter by session type.
     *
     * Examples:
     * userId only                     -> all sessions
     * userId + BOOTCAMP              -> only bootcamp sessions
     * userId + AI_TRAINING           -> only ai training sessions
     * ---------------------------------------------------------
     */
    const baseWhere = {
      userId,
      ...(mode ? { type: mode } : {}),
    };

    /**
     * ---------------------------------------------------------
     * Fetch session data in parallel for better performance
     * ---------------------------------------------------------
     */
    const [completedSessions, inProgressSessions, failedSessions] =
      await Promise.all([
        this.sessionsRepository.find(
          {
            ...baseWhere,
            status: SessionStatus.COMPLETED,
          },
          {
            select: {
              id: true,
              status: true,
              createdAt: true,
              type: true,
            },
          },
        ),

        this.sessionsRepository.find(
          {
            ...baseWhere,
            status: SessionStatus.IN_PROGRESS,
          },
          {
            select: {
              id: true,
              status: true,
              createdAt: true,
              type: true,
            },
          },
        ),

        this.sessionsRepository.find(
          {
            ...baseWhere,
            status: SessionStatus.COMPLETED,
            report: {
              overAllResult: false,
            },
          },
          {
            select: {
              id: true,
            },
          },
        ),
      ]);

    /**
     * ---------------------------------------------------------
     * Calculate counts
     * ---------------------------------------------------------
     */
    const totalFailedSession = failedSessions.length;
    const totalPassedSession = completedSessions.length - totalFailedSession;

    /**
     * ---------------------------------------------------------
     * Generate running session numbers
     * Example:
     * Session 1
     * Session 2
     * Session 3
     * ---------------------------------------------------------
     */
    let sessionCount = 1;

    /**
     * ---------------------------------------------------------
     * Get all completed session IDs
     * Needed to fetch reports
     * ---------------------------------------------------------
     */
    const completedSessionIds = completedSessions.map((session) => session.id);

    /**
     * ---------------------------------------------------------
     * Fetch reports only if completed sessions exist
     * ---------------------------------------------------------
     */
    const completedSessionReports =
      completedSessionIds.length > 0
        ? await this.reportsService.getReports({
            sessionId: {
              in: completedSessionIds,
            },
          })
        : [];

    /**
     * ---------------------------------------------------------
     * Collect all topic IDs used in reports
     * ---------------------------------------------------------
     */
    const allTopicIds = completedSessionReports.flatMap((report) =>
      report.topicEvaluations.map((evaluation) => evaluation.topicId),
    );

    /**
     * ---------------------------------------------------------
     * Fetch topic/video metadata
     * ---------------------------------------------------------
     */
    const videos =
      allTopicIds.length > 0
        ? await this.videosService.getTopicByIds(allTopicIds)
        : [];

    /**
     * ---------------------------------------------------------
     * Convert array into Map for fast lookup
     * topicId => topic data
     * ---------------------------------------------------------
     */
    const videosMap = new Map(videos.map((video) => [video.id, video]));

    /**
     * ---------------------------------------------------------
     * Format completed sessions response
     * ---------------------------------------------------------
     */
    const updatedCompletedSessions = completedSessions.map((session) => {
      const report = completedSessionReports.find(
        (item) => item.sessionId === session.id,
      );

      return {
        id: session.id,
        status: session.status,
        type: session.type,
        createdAt: session.createdAt,
        sessionNumber: sessionCount++,

        overAllResult: report?.overAllResult ?? null,

        topicEvaluations:
          report?.topicEvaluations.map((topic) => ({
            topicId: topic.topicId,
            passed: topic.passed,
            title: videosMap.get(topic.topicId)?.title ?? 'Unknown Topic',
          })) ?? [],
      };
    });

    /**
     * ---------------------------------------------------------
     * Format in-progress sessions response
     * ---------------------------------------------------------
     */
    const updatedInProgressSessions = inProgressSessions.map((session) => ({
      id: session.id,
      status: session.status,
      type: session.type,
      createdAt: session.createdAt,
      sessionNumber: sessionCount++,
    }));

    /**
     * ---------------------------------------------------------
     * Final response
     * ---------------------------------------------------------
     */
    return {
      completedSessions: updatedCompletedSessions,
      inProgressSessions: updatedInProgressSessions,

      totalFailedSession,
      totalPassedSession,

      totalSessionCompleted: completedSessions.length,

      /**
       * If mode is provided:
       * max sessions for that mode
       *
       * If no mode:
       * overall max sessions
       */
      totalSessions: this.MAX_SESSION_COUNT,
    };
  }

  async getSessionsByUserId(userId: string, mode?: SYSTEM_MODE) {
    const sessions = await this.getSessions(
      {
        userId,
        type: mode,
        status: {
          in: [SessionStatus.COMPLETED, SessionStatus.IN_PROGRESS],
        },
      },
      {
        select: {
          id: true,
          status: true,
          createdAt: true,
          type: true,
        },
      },
    );

    let completedSessions = [];
    let inProgressSessions = [];

    sessions.sessions.forEach((session) => {
      if (session.status === SessionStatus.COMPLETED) {
        completedSessions.push(session);
      } else if (session.status === SessionStatus.IN_PROGRESS) {
        inProgressSessions.push(session);
      }
    });

    return {
      inProgressSessions,
      completedSessions,
    };
  }

  async getFailedTopics(userId: string) {
    const reports = await this.reportsService.getReports({
      userId,
    });

    const topicsMap = new Map<
      string,
      { topicId: string; passed: boolean; topicFeedback: string }
    >();

    for (const report of reports) {
      const evalutationTopics = report.topicEvaluations;
      for (const evaluation of evalutationTopics) {
        topicsMap.set(evaluation.topicId, evaluation);
      }
    }

    const failedTopics = [];
    const passedTopics = [];
    for (const [key, value] of topicsMap) {
      if (value.passed) {
        passedTopics.push({
          topicId: key,
          passed: value.passed,
          topicFeedback: value.topicFeedback,
        });
      } else {
        failedTopics.push({
          topicId: key,
          passed: value.passed,
          topicFeedback: value.topicFeedback,
        });
      }
    }

    return { failedTopics, passedTopics };
  }

  async startSessionFromWebhook(sessionId: string, callId: string) {
    const session = await this.sessionsRepository.findUnique({
      id: sessionId,
    });

    if (!session) {
      throw new BadRequestException('Session not found');
    }

    if (session.status !== 'CREATED') {
      throw new BadRequestException('Session already started');
    }

    const updatedSession = await this.sessionsRepository.updateSession({
      where: { id: sessionId },
      data: { status: 'IN_PROGRESS', callId },
    });

    return updatedSession;
  }

  async endSessionFromWebhook({
    sessionId,
    messages,
    recordingUrl,
    cost,
    callDurationInMs,
  }: {
    sessionId: string;
    messages: VapiMessage[];
    recordingUrl: string;
    cost: number;
    callDurationInMs: number;
  }) {
    const session = await this.sessionsRepository.findUnique(
      {
        id: sessionId,
      },
      {
        omit: {},
        include: {
          user: true,
          profile: true,
        },
      },
    );

    if (!session) {
      throw new BadRequestException('Session not found');
    }

    await this.sessionsRepository.updateSession({
      where: { id: sessionId },
      data: {
        transcript: messages as any,
        audioUrl: recordingUrl,
        callCost: cost,
        callDurationInMs: callDurationInMs,
      },
    });

    const topics = await this.videosService.getTopicByIds(session.videoIds);

    // complete the report evaluation and update the session with the report result asynchronously
    const transcript = messages
      .slice(1)
      .map((msg) => `${msg.role}: ${msg.message}`)
      .join('\n');

    let userProfileEvaluationCriteria = ((session as any)?.profile as Profiles)
      ?.evaluationCriteria;

    if (session.type === SYSTEM_MODE.AI_TRAINING) {
      const { evaluationData, totalCost } =
        await this.evaluationService.evaluateAITrainingRound(
          transcript,
          topics,
          userProfileEvaluationCriteria,
        );

      console.log(
        'Evaluation Data for Bootcamp:',
        JSON.stringify(evaluationData, null, 2),
      );

      await this.reportsService.createReport({
        overAllFeedback: '',
        overAllResult: Boolean(evaluationData.scorecard.overall_passed),
        rawReportOutput: evaluationData,
        user: {
          connect: {
            id: session.userId,
          },
        },
        session: {
          connect: {
            id: sessionId,
          },
        },
        topicEvaluations: [],
      });

      await this.sessionsRepository.updateSession({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          evaluationCost: totalCost,
        },
      });
    } else {
      const { evaluationData, totalCost } =
        await this.evaluationService.evaluateBootcampRound(
          transcript,
          topics,
          userProfileEvaluationCriteria,
        );

      console.log(
        'Evaluation Data for Bootcamp:',
        JSON.stringify(evaluationData, null, 2),
      );

      await this.reportsService.createReport({
        overAllFeedback: evaluationData.overall_feedback,
        overAllResult: Boolean(evaluationData.overall_passed),
        user: {
          connect: {
            id: session.userId,
          },
        },
        session: {
          connect: {
            id: sessionId,
          },
        },
        topicEvaluations: evaluationData.topic_evaluations.map((te) => ({
          ...te,
          passed: Boolean(te.passed), // Convert 0/1 to boolean
        })),
      });

      await this.sessionsRepository.updateSession({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          evaluationCost: totalCost,
        },
      });
    }

    return {
      message: 'Session ended and report created successfully',
      ok: true,
    };
  }

  async getCandidateSessionDetails(sessionId: string) {
    const report = await this.reportsService.getUniqueReport(
      {
        sessionId,
      },
      {
        include: {
          session: {
            select: {
              type: true,
            },
          },
        },
      },
    );

    if (!report) {
      throw new NotFoundException('Report not found for the given session ID');
    }

    console.log({ report });

    const evaluations = report.topicEvaluations;

    const topicsIds = evaluations.map((evaluation) => evaluation.topicId);

    const videos = await this.videosService.getTopicByIds(topicsIds);

    const videosMap = new Map(videos.map((v) => [v.id, v]));

    const updatedEvaluations = evaluations.map((evaluation) => ({
      ...evaluation,
      title: videosMap.get(evaluation.topicId)?.title || 'Unknown Topic',
    }));

    return {
      ...report,
      topicEvaluations: updatedEvaluations,
    };
  }

  async getSession(sessionId: string) {
    const session = (await this.sessionsRepository.findUnique(
      { id: sessionId },
      {
        include: {
          report: true,
          profile: true,
        },
      },
    )) as Sessions & {
      report?: Reports;
      profile: Profiles;
    };

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const { failedTopics } = await this.getFailedTopics(session.userId);

    // Only consider failed topics that are part of THIS session's selected videoIds.
    // This prevents topics from other sessions leaking into the prompt.
    const sessionVideoIdSet = new Set(session?.videoIds ?? []);
    const relevantFailedTopics = failedTopics.filter((topic) =>
      sessionVideoIdSet.has(topic.topicId),
    );

    const newlySelectedVideoIds = session?.videoIds?.filter(
      (id) => !relevantFailedTopics.some((topic) => topic.topicId === id),
    );
    const newlySelectedVideos = await this.videosService.getTopicByIds(
      newlySelectedVideoIds,
    );
    const failedVideos = await this.videosService.getTopicByIds(
      relevantFailedTopics.map((topic) => topic.topicId),
    );

    // Build map for faster lookup
    const videosMap = new Map(
      [...newlySelectedVideos, ...failedVideos].map((v) => [v.id, v]),
    );

    const report = session.report;
    const topicEvaluations = report?.topicEvaluations ?? [];
    const updatedTopicEvaluations = topicEvaluations.map((te) => ({
      ...te,
      title: videosMap.get(te.topicId)?.title || 'Unknown Topic',
    }));

    const rolesTypes: Set<TranscriptRoleTypes> = new Set(['user', 'bot']);
    let updatedTranscription: Transcript[] = session.transcript as Transcript[];
    updatedTranscription = updatedTranscription?.filter(
      (msg) => rolesTypes.has(msg.role) && msg.message,
    );

    return {
      ...session,
      transcript: updatedTranscription,
      report: report
        ? {
            ...report,
            topicEvaluations: updatedTopicEvaluations,
          }
        : null,
      videoIds: undefined,
      topics: newlySelectedVideos,
      previousSessionTopics: failedVideos, // Only failed topics that belong to this session
    };
  }

  async getAiPromptForSession(sessionId: string) {
    console.log("test 1")
    await this.validateSessionId(sessionId);

    const session = await this.getSession(sessionId);

    console.log("test 2")
    let topics = session?.topics || [];


    console.log("test 3")
    const user = await this.userService.getUniqueUser({
      id: session.userId,
    });


    console.log("test 4")
    const previousReviewString = formatTopics(session.previousSessionTopics);
    const currentReviewString = formatTopics(topics);

    console.log("test 5")
    let result = '';
    if (session.type === SYSTEM_MODE.AI_TRAINING) {
      result = GET_AI_TRAINING_PROMPT({
        candidateName: user.name,
        candidateProfile: session.profile.title,
        topics: currentReviewString,
        yoe: user.yoe,
      });
    } else {
      console.log("test 6")
      result = GET_NEW_AGENT_PROMPT({
        candidateName: user.name,
        candidateProfile: session.profile.title,
        currentTopics: currentReviewString,
        previousReviewTopics: previousReviewString,
        questionRules: getQuestionRules(session.profile.evaluationCriteria),
      });
    }

    return {
      prompt: result,
      userName: user.name,
    };
  }

  async deleteSession(sessionId: string) {
    await this.validateSessionId(sessionId);

    await this.sessionsRepository.deleteSession({ id: sessionId });

    return { message: 'Session deleted successfully' };
  }

  // Create session will be done by admin so no limit on session creation
  async createSession({
    videoIds,
    candidateId,
    mode,
    isSelectAll,
    profileId,
  }: {
    videoIds: string[];
    candidateId: string;
    mode: SYSTEM_MODE;
    isSelectAll?: boolean;
    profileId: string;
  }) {
    try {
      // 1. Remove any unfinished (CREATED) sessions
      const activeSessions = await this.sessionsRepository.find({
        userId: candidateId,
        status: SessionStatus.CREATED,
        type: mode,
      });

      if (activeSessions.length) {
        await Promise.all(
          activeSessions.map((session) =>
            this.sessionsRepository.deleteSession({ id: session.id }),
          ),
        );
      }

      // validate profileId
      const profile = await this.profilesService.getById(profileId);

      if (!profile) {
        throw new BadRequestException('Invalid profile ID');
      }

      if (isSelectAll) {
        const allTopics = await this.videosService.getTopics({
          where: {
            type: mode,
          },
          pageSize: 1000,
        });
        videoIds = allTopics.topics.map((topic) => topic.id);
      } else {
        // Make sure all the videos id are valid and belong to the correct mode
        const videos = await this.videosService.getTopicByIds(videoIds);
        if (videos.length !== videoIds.length) {
          throw new BadRequestException('One or more video IDs are invalid');
        }

        const invalidVideo = videos.find((video) => video.type !== mode);
        if (invalidVideo) {
          throw new BadRequestException(
            `Video with ID ${invalidVideo.id} does not belong to mode ${mode}`,
          );
        }
      }

      // 5. Create new session
      const newSession = await this.sessionsRepository.createSession({
        videoIds,
        type: mode,
        user: {
          connect: { id: candidateId },
        },
        profile: {
          connect: { id: profileId },
        },
      });

      return {
        newSession,
      };
    } catch (error) {
      console.error('Error starting session:', error);
      throw error;
    }
  }
}
