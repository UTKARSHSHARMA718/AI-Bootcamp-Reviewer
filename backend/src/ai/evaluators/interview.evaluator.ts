import { Injectable } from '@nestjs/common';
import { OpenAIService } from '../openai/openai.service';
import { EvaluationCriteria, VideosMetadata } from '@prisma/client';
import {
  buildInterviewEvaluationPrompt,
  EVAL_CRITERIA_CONCEPTUAL,
  EVAL_CRITERIA_STRATEGIC,
  EVAL_CRITERIA_TECHNICAL,
} from '../prompts/interview-evaluation.prompt';
import { buildInterviewEvaluationPrompt_ai_training } from '../prompts/ai-training-evaluation.prompts';
@Injectable()
export class InterviewEvaluator {
  private readonly SYSTEM_PROMPT =
    'You are an expert technical reviewer evaluating candidate performance. Always return valid JSON responses.';

  constructor(private readonly openaiService: OpenAIService) {}

  convertTopicsToString(topics: VideosMetadata[]) {
    let result = '';

    topics.forEach((topic) => {
      result += `ID: ${topic.id}\n`; // Include the ID of the topic
      result += `Title: ${topic.title}\n`;
      result += '\n'; // Add a newline between topics for separation
    });

    return result.trim();
  }

  private getProfileEvalCriteria(profileCategory: EvaluationCriteria): string {
    const criteriaMap: Record<EvaluationCriteria, string> = {
      [EvaluationCriteria.CONCEPTUAL]: EVAL_CRITERIA_CONCEPTUAL,
      [EvaluationCriteria.STRATEGICAL]: EVAL_CRITERIA_STRATEGIC,
      [EvaluationCriteria.TECHNICAL]: EVAL_CRITERIA_TECHNICAL,
    };

    return criteriaMap[profileCategory] || EVAL_CRITERIA_STRATEGIC;
  }

  private logEvaluationContext(context: string): void {
    console.log('-----------------------------XXXXXXXXXXXXXXXXXXXXXXXXXXXX');
    console.log('Evaluation Context:', context);
    console.log('-----------------------------XXXXXXXXXXXXXXXXXXXXXXXXXXXX');
  }

  private buildFallbackEvaluation(topics: VideosMetadata[]) {
    return {
      topic_evaluations: topics.map((topic) => ({
        topicId: topic.id,
        passed: 0,
        topicFeedback: 'Evaluation failed due to response parsing error.',
      })),
      overall_feedback: 'Evaluation failed due to response parsing error.',
      overall_result: false,
    };
  }

  private async executeEvaluation<T>(
    evaluationContext: string,
    topics: VideosMetadata[],
  ): Promise<{ evaluationData: T; totalCost: number | undefined }> {
    this.logEvaluationContext(evaluationContext);

    const response = await this.openaiService.chatCompletion([
      {
        role: 'system',
        content: this.SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: evaluationContext,
      },
    ]);

    let evaluationData: T;

    try {
      evaluationData = JSON.parse(response?.content || '{}');
    } catch (error) {
      console.error('Error parsing evaluation response:', error);

      evaluationData = this.buildFallbackEvaluation(topics) as T;
    }

    return {
      evaluationData,
      totalCost: response?.totalCost,
    };
  }

  async evaluateBootcampRound(
    transcript: string,
    topics: VideosMetadata[],
    profileCategory: EvaluationCriteria,
  ): Promise<TInterviewEvaluation> {
    const topicsList = this.convertTopicsToString(topics);

    const evaluationContext = buildInterviewEvaluationPrompt({
      transcript,
      topicsList,
      profileCategory,
      profileEvalCriteria: this.getProfileEvalCriteria(profileCategory),
    });

    return this.executeEvaluation(evaluationContext, topics);
  }

  async evaluateAITrainingRound(
    transcript: string,
    topics: VideosMetadata[],
    profile: string,
  ): Promise<AiTrainingEvaluation> {
    const topicsList = this.convertTopicsToString(topics);

    const evaluationContext = buildInterviewEvaluationPrompt_ai_training({
      transcript,
      topicsList,
      profile,
    });

    return this.executeEvaluation(evaluationContext, topics);
  }
}

type TInterviewEvaluation = {
  evaluationData: TopicEvaluationType;
  totalCost: number;
};

export type TopicEvaluationType = {
  topic_evaluations: {
    topicId: string;
    passed: 0 | 1;
    topicFeedback: string;
  }[];
  overall_feedback: string;
  overall_passed: boolean;
};

export type AiTrainingEvaluation = {
  evaluationData: CandidateAiTrainingReport;
  totalCost: number;
};

export type CandidateAiTrainingReport = {
  candidate_name: string;
  final_score: number;
  verdict: string;

  scorecard: {
    introduction: {
      score: number;
      section_weight: number;
    };
    project_deep_dive: {
      score: number;
      section_weight: number;
    };
    topic_average: {
      score: number;
      section_weight: number;
    };
    overall_passed: number;
  };

  introduction: {
    scores: {
      clarity_of_communication: number;
      confidence_and_tone: number;
      relevance_of_background: number;
      conciseness: number;
    };
    intro_score: number;
    introduction_passed: number;
    introduction_feedback: string;
  };

  project: {
    scores: {
      technical_depth: number;
      ownership_and_impact: number;
      problem_solving_approach: number;
      decision_rationale: number;
      lessons_learned: number;
    };
    project_score: number;
    project_passed: number;
    project_feedback: string;
  };

  topic_average: {
    scores: {
      conceptual_accuracy: number;
      depth_of_explanation: number;
      real_world_application: number;
      handling_followups: number;
    };
    score: number;
  };

  detailed_feedback: {
    strengths: {
      section_or_topic: string;
      topicId: string | null;
      feedback: string;
    }[];
    areas_of_improvement: {
      section_or_topic: string;
      topicId: string | null;
      feedback: string;
    }[];
  };
};
