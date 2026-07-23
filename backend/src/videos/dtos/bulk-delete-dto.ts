import { ArrayMinSize, IsArray, IsMongoId } from 'class-validator';

export class BulkDeleteDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one id must be provided' })
  @IsMongoId({
    each: true,
    message: 'Each id must be a valid MongoDB ObjectId',
  })
  topicIds: string[];
}
