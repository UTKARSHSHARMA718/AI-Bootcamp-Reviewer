import { VideosMetadata } from "@prisma/client";

export function formatTopics(topics: Partial<VideosMetadata>[]): string {
  return topics
    .map((topic, index) => {
      return `${index + 1}. ${topic.title}`;
    })
    .join('\n');
}
