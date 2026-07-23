export interface Profile {
  id: string;
  title: string;
  evaluationCriteria: string;
  createdAt: string;
}

export interface GetProfilesPayload {
  page: number;
  perPage: number;
}

export interface GetProfileResponse {
  profiles: Profile[];
  total: number;
}

export interface CreateProfilePayload {
  title: string;
  evaluationCriteria: string;
}

export interface CreateProfileResponse {
  message: string;
}

export interface UpdateProfilePayload extends CreateProfilePayload {
  id: string;
}

export interface UpdateProfileResponse {
  message: string;
}

export interface DeleteProfilePayload {
  id: string;
}

export interface DeleteProfileResponse {
  message: string;
}

export interface GetEvaluationCriteriaResponse {
  criteria: {
    label: string;
  }[];
}
