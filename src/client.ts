/**
 * Greenhouse Harvest API Client
 *
 * Comprehensive implementation of the Greenhouse Harvest API.
 * Reference: https://developers.greenhouse.io/harvest.html
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  ActivityFeedItem,
  Application,
  ApprovalFlow,
  Candidate,
  CandidateTag,
  CloseReason,
  CustomField,
  CustomFieldOption,
  Degree,
  DemographicAnswer,
  DemographicAnswerOption,
  DemographicQuestion,
  DemographicQuestionSet,
  Department,
  Discipline,
  EEOCData,
  EmailTemplate,
  Job,
  JobOpening,
  JobPost,
  JobStage,
  Offer,
  Office,
  PaginatedResponse,
  PaginationParams,
  ProspectPool,
  RejectionReason,
  ScheduledInterview,
  School,
  Scorecard,
  Source,
  TrackingLink,
  User,
  UserRole,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, CrmApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://harvest.greenhouse.io/v1';

// =============================================================================
// Greenhouse Client Interface
// =============================================================================

export interface GreenhouseClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Jobs
  listJobs(params?: JobListParams): Promise<PaginatedResponse<Job>>;
  getJob(jobId: number): Promise<Job>;
  createJob(input: JobCreateInput): Promise<Job>;
  updateJob(jobId: number, input: JobUpdateInput): Promise<Job>;
  listJobStages(jobId: number): Promise<JobStage[]>;
  getHiringTeam(jobId: number): Promise<HiringTeamResponse>;
  addHiringTeamMember(jobId: number, input: HiringTeamMemberInput): Promise<void>;
  removeHiringTeamMember(jobId: number, userId: number): Promise<void>;

  // Job Openings
  listJobOpenings(params?: JobOpeningListParams): Promise<PaginatedResponse<JobOpening>>;
  getJobOpening(jobId: number, openingId: number): Promise<JobOpening>;
  createJobOpenings(input: JobOpeningCreateInput): Promise<JobOpening[]>;
  updateJobOpening(openingId: number, input: JobOpeningUpdateInput): Promise<JobOpening>;

  // Job Posts
  listJobPosts(params?: JobPostListParams): Promise<PaginatedResponse<JobPost>>;
  getJobPost(jobPostId: number): Promise<JobPost>;
  updateJobPost(jobPostId: number, input: JobPostUpdateInput): Promise<JobPost>;
  updateJobPostStatus(jobPostId: number, status: 'live' | 'offline'): Promise<JobPost>;

  // Candidates
  listCandidates(params?: CandidateListParams): Promise<PaginatedResponse<Candidate>>;
  getCandidate(candidateId: number): Promise<Candidate>;
  createCandidate(input: CandidateCreateInput): Promise<Candidate>;
  updateCandidate(candidateId: number, input: CandidateUpdateInput): Promise<Candidate>;
  deleteCandidate(candidateId: number): Promise<void>;
  addCandidateNote(candidateId: number, input: NoteInput): Promise<void>;
  addCandidateEmail(candidateId: number, input: EmailInput): Promise<void>;
  addCandidateAttachment(candidateId: number, input: AttachmentInput): Promise<void>;
  addCandidateEducation(candidateId: number, input: EducationInput): Promise<void>;
  deleteCandidateEducation(candidateId: number, educationId: number): Promise<void>;
  addCandidateEmployment(candidateId: number, input: EmploymentInput): Promise<void>;
  deleteCandidateEmployment(candidateId: number, employmentId: number): Promise<void>;
  anonymizeCandidate(candidateId: number): Promise<void>;
  mergeCandidates(primaryCandidateId: number, duplicateCandidateId: number): Promise<void>;
  getActivityFeed(candidateId: number): Promise<ActivityFeedItem[]>;

  // Candidate Tags
  listCandidateTags(): Promise<CandidateTag[]>;
  createCandidateTag(name: string): Promise<CandidateTag>;
  deleteCandidateTag(tagId: number): Promise<void>;
  addTagToCandidate(candidateId: number, tagId: number): Promise<void>;
  removeTagFromCandidate(candidateId: number, tagId: number): Promise<void>;

  // Applications
  listApplications(params?: ApplicationListParams): Promise<PaginatedResponse<Application>>;
  getApplication(applicationId: number): Promise<Application>;
  createApplication(candidateId: number, input: ApplicationCreateInput): Promise<Application>;
  updateApplication(applicationId: number, input: ApplicationUpdateInput): Promise<Application>;
  deleteApplication(applicationId: number): Promise<void>;
  advanceApplication(applicationId: number, fromStageId?: number): Promise<void>;
  moveApplication(applicationId: number, fromStageId: number, toStageId: number): Promise<void>;
  transferApplication(applicationId: number, newJobId: number, newStageId?: number): Promise<void>;
  rejectApplication(applicationId: number, input?: RejectApplicationInput): Promise<void>;
  unrejectApplication(applicationId: number): Promise<void>;
  hireApplication(applicationId: number, input: HireApplicationInput): Promise<void>;
  convertProspect(applicationId: number, jobId: number): Promise<void>;
  addApplicationAttachment(applicationId: number, input: AttachmentInput): Promise<void>;

  // Scheduled Interviews
  listScheduledInterviews(params?: ScheduledInterviewListParams): Promise<PaginatedResponse<ScheduledInterview>>;
  getScheduledInterview(interviewId: number): Promise<ScheduledInterview>;
  createScheduledInterview(input: ScheduledInterviewCreateInput): Promise<ScheduledInterview>;
  updateScheduledInterview(interviewId: number, input: ScheduledInterviewUpdateInput): Promise<ScheduledInterview>;
  deleteScheduledInterview(interviewId: number): Promise<void>;

  // Scorecards
  listScorecards(params?: ScorecardListParams): Promise<PaginatedResponse<Scorecard>>;
  getScorecard(scorecardId: number): Promise<Scorecard>;
  listApplicationScorecards(applicationId: number): Promise<Scorecard[]>;

  // Offers
  listOffers(params?: OfferListParams): Promise<PaginatedResponse<Offer>>;
  getOffer(offerId: number): Promise<Offer>;
  listApplicationOffers(applicationId: number): Promise<Offer[]>;
  getCurrentOffer(applicationId: number): Promise<Offer>;
  updateCurrentOffer(applicationId: number, input: OfferUpdateInput): Promise<Offer>;

  // Sources
  listSources(): Promise<Source[]>;

  // Rejection Reasons
  listRejectionReasons(): Promise<RejectionReason[]>;

  // Close Reasons
  listCloseReasons(): Promise<CloseReason[]>;

  // Departments
  listDepartments(): Promise<Department[]>;
  getDepartment(departmentId: number): Promise<Department>;
  createDepartment(input: DepartmentInput): Promise<Department>;
  updateDepartment(departmentId: number, input: DepartmentInput): Promise<Department>;

  // Offices
  listOffices(): Promise<Office[]>;
  getOffice(officeId: number): Promise<Office>;
  createOffice(input: OfficeInput): Promise<Office>;
  updateOffice(officeId: number, input: OfficeInput): Promise<Office>;

  // Users
  listUsers(params?: UserListParams): Promise<PaginatedResponse<User>>;
  getUser(userId: number): Promise<User>;
  createUser(input: UserCreateInput): Promise<User>;
  updateUser(userId: number, input: UserUpdateInput): Promise<User>;
  disableUser(userId: number): Promise<void>;
  enableUser(userId: number): Promise<void>;
  getPendingApprovals(userId: number): Promise<ApprovalFlow[]>;

  // User Roles
  listUserRoles(): Promise<UserRole[]>;

  // Custom Fields
  listCustomFields(fieldType?: string): Promise<CustomField[]>;
  getCustomField(customFieldId: number): Promise<CustomField>;
  createCustomField(input: CustomFieldCreateInput): Promise<CustomField>;
  updateCustomField(customFieldId: number, input: CustomFieldUpdateInput): Promise<CustomField>;
  deleteCustomField(customFieldId: number): Promise<void>;
  listCustomFieldOptions(customFieldId: number): Promise<CustomFieldOption[]>;
  createCustomFieldOption(customFieldId: number, input: CustomFieldOptionInput): Promise<CustomFieldOption>;
  updateCustomFieldOption(customFieldId: number, optionId: number, input: CustomFieldOptionInput): Promise<CustomFieldOption>;
  deleteCustomFieldOption(customFieldId: number, optionId: number): Promise<void>;

  // Email Templates
  listEmailTemplates(): Promise<EmailTemplate[]>;
  getEmailTemplate(templateId: number): Promise<EmailTemplate>;

  // Approval Flows
  listJobApprovalFlows(jobId: number): Promise<ApprovalFlow[]>;
  getApprovalFlow(approvalFlowId: number): Promise<ApprovalFlow>;
  requestApprovals(input: ApprovalRequestInput): Promise<ApprovalFlow>;

  // EEOC Data
  listEEOCData(params?: EEOCListParams): Promise<PaginatedResponse<EEOCData>>;
  getApplicationEEOC(applicationId: number): Promise<EEOCData>;

  // Demographic Data
  listDemographicQuestionSets(): Promise<DemographicQuestionSet[]>;
  getDemographicQuestionSet(setId: number): Promise<DemographicQuestionSet>;
  listDemographicQuestions(params?: DemographicQuestionParams): Promise<DemographicQuestion[]>;
  getDemographicQuestion(questionId: number): Promise<DemographicQuestion>;
  listDemographicAnswerOptions(params?: DemographicAnswerOptionParams): Promise<DemographicAnswerOption[]>;
  getDemographicAnswerOption(optionId: number): Promise<DemographicAnswerOption>;
  listDemographicAnswers(params?: DemographicAnswerParams): Promise<DemographicAnswer[]>;
  getDemographicAnswer(answerId: number): Promise<DemographicAnswer>;

  // Prospect Pools
  listProspectPools(): Promise<ProspectPool[]>;
  getProspectPool(poolId: number): Promise<ProspectPool>;

  // Education Reference Data
  listDegrees(): Promise<Degree[]>;
  listDisciplines(): Promise<Discipline[]>;
  listSchools(): Promise<School[]>;

  // Tracking Links
  getTrackingLink(token: string): Promise<TrackingLink>;
}

// =============================================================================
// Input Types
// =============================================================================

export interface JobListParams extends PaginationParams {
  status?: 'open' | 'closed' | 'draft';
  departmentId?: number;
  officeId?: number;
  requisitionId?: string;
  createdBefore?: string;
  createdAfter?: string;
  updatedBefore?: string;
  updatedAfter?: string;
}

export interface JobCreateInput {
  templateJobId?: number;
  name: string;
  requisitionId?: string;
  notes?: string;
  anywhere?: boolean;
  officeIds?: number[];
  departmentId?: number;
  openingIds?: string[];
  numberOfOpenings?: number;
}

export interface JobUpdateInput {
  name?: string;
  requisitionId?: string;
  notes?: string;
  anywhere?: boolean;
  officeIds?: number[];
  departmentId?: number;
  status?: 'open' | 'closed';
  customFields?: Record<string, unknown>;
}

export interface JobOpeningListParams extends PaginationParams {
  jobId?: number;
  status?: 'open' | 'closed';
}

export interface JobOpeningCreateInput {
  jobId: number;
  openingIds?: string[];
  numberOfOpenings?: number;
  statusOffersOnly?: boolean;
  targetStartDate?: string;
}

export interface JobOpeningUpdateInput {
  openingId?: string;
  status?: 'open' | 'closed';
  closeReasonId?: number;
  targetStartDate?: string;
  customFields?: Record<string, unknown>;
}

export interface JobPostListParams extends PaginationParams {
  jobId?: number;
  live?: boolean;
  active?: boolean;
}

export interface JobPostUpdateInput {
  title?: string;
  location?: string;
  content?: string;
}

export interface CandidateListParams extends PaginationParams {
  jobId?: number;
  email?: string;
  candidateIds?: number[];
  createdBefore?: string;
  createdAfter?: string;
  updatedBefore?: string;
  updatedAfter?: string;
}

export interface CandidateCreateInput {
  firstName: string;
  lastName: string;
  company?: string;
  title?: string;
  isPrivate?: boolean;
  phoneNumbers?: Array<{ value: string; type: string }>;
  addresses?: Array<{ value: string; type: string }>;
  emailAddresses?: Array<{ value: string; type: string }>;
  websiteAddresses?: Array<{ value: string; type: string }>;
  socialMediaAddresses?: Array<{ value: string }>;
  tags?: string[];
  customFields?: Record<string, unknown>;
  recruiterEmail?: string;
  coordinatorEmail?: string;
  applications?: Array<{
    jobId: number;
    sourceId?: number;
    referrer?: { type: string; value: string };
    initialStageId?: number;
    attachments?: AttachmentInput[];
  }>;
}

export interface CandidateUpdateInput {
  firstName?: string;
  lastName?: string;
  company?: string;
  title?: string;
  isPrivate?: boolean;
  phoneNumbers?: Array<{ value: string; type: string }>;
  addresses?: Array<{ value: string; type: string }>;
  emailAddresses?: Array<{ value: string; type: string }>;
  websiteAddresses?: Array<{ value: string; type: string }>;
  socialMediaAddresses?: Array<{ value: string }>;
  tags?: string[];
  customFields?: Record<string, unknown>;
  recruiterEmail?: string;
  coordinatorEmail?: string;
}

export interface NoteInput {
  userId: number;
  body: string;
  visibility: 'admin_only' | 'private' | 'public';
}

export interface EmailInput {
  userId: number;
  to: string;
  from: string;
  cc?: string[];
  subject: string;
  body: string;
}

export interface AttachmentInput {
  filename: string;
  type: 'resume' | 'cover_letter' | 'admin_only' | 'take_home_test' | 'offer_packet' | 'other';
  content?: string;
  contentType?: string;
  url?: string;
}

export interface EducationInput {
  schoolId?: number;
  schoolName?: string;
  degreeId?: number;
  degree?: string;
  disciplineId?: number;
  discipline?: string;
  startDate?: string;
  endDate?: string;
}

export interface EmploymentInput {
  companyName: string;
  title?: string;
  startDate?: string;
  endDate?: string;
}

export interface ApplicationListParams extends PaginationParams {
  jobId?: number;
  candidateId?: number;
  status?: 'active' | 'rejected' | 'hired';
  lastActivityAfter?: string;
  createdBefore?: string;
  createdAfter?: string;
}

export interface ApplicationCreateInput {
  jobId: number;
  sourceId?: number;
  referrer?: { type: string; value: string };
  initialStageId?: number;
  attachments?: AttachmentInput[];
  prospectPoolId?: number;
  prospectStageId?: number;
  prospectOwnerId?: number;
}

export interface ApplicationUpdateInput {
  sourceId?: number;
  referrer?: { type: string; value: string };
  customFields?: Record<string, unknown>;
}

export interface RejectApplicationInput {
  rejectionReasonId?: number;
  rejectionEmailTemplateId?: number;
  notes?: string;
  sendEmail?: boolean;
}

export interface HireApplicationInput {
  startDate?: string;
  openingId?: number;
  closeReasonId?: number;
}

export interface ScheduledInterviewListParams extends PaginationParams {
  applicationId?: number;
  interviewId?: number;
  startsBefore?: string;
  startsAfter?: string;
  updatedBefore?: string;
  updatedAfter?: string;
}

export interface ScheduledInterviewCreateInput {
  applicationId: number;
  interviewId: number;
  interviewerIds: number[];
  organizerId?: number;
  start: string;
  end: string;
  location?: string;
  externalEventId?: string;
  sendNotifications?: boolean;
}

export interface ScheduledInterviewUpdateInput {
  start?: string;
  end?: string;
  location?: string;
  externalEventId?: string;
  interviewerIds?: number[];
  sendNotifications?: boolean;
}

export interface ScorecardListParams extends PaginationParams {
  applicationId?: number;
  interviewId?: number;
  interviewerId?: number;
  createdAfter?: string;
  updatedAfter?: string;
}

export interface OfferListParams extends PaginationParams {
  applicationId?: number;
  status?: 'unresolved' | 'accepted' | 'rejected' | 'deprecated';
  createdBefore?: string;
  createdAfter?: string;
  resolvedAfter?: string;
  sentAfter?: string;
}

export interface OfferUpdateInput {
  startsAt?: string;
  customFields?: Record<string, unknown>;
}

export interface DepartmentInput {
  name: string;
  parentId?: number;
  externalId?: string;
}

export interface OfficeInput {
  name: string;
  parentId?: number;
  location?: { name: string };
  primaryContactUserId?: number;
  externalId?: string;
}

export interface UserListParams extends PaginationParams {
  email?: string;
  employeeId?: string;
  createdBefore?: string;
  createdAfter?: string;
  updatedBefore?: string;
  updatedAfter?: string;
}

export interface UserCreateInput {
  firstName: string;
  lastName: string;
  email: string;
  sendEmail?: boolean;
  disableUserOnCreate?: boolean;
  employeeId?: string;
  officeIds?: number[];
  departmentIds?: number[];
}

export interface UserUpdateInput {
  firstName?: string;
  lastName?: string;
  employeeId?: string;
  officeIds?: number[];
  departmentIds?: number[];
}

export interface CustomFieldCreateInput {
  name: string;
  fieldType: string;
  valueType: string;
  private?: boolean;
  required?: boolean;
  description?: string;
  exposeInJobBoardApi?: boolean;
  apiOnly?: boolean;
  officeIds?: number[];
  departmentIds?: number[];
}

export interface CustomFieldUpdateInput {
  name?: string;
  private?: boolean;
  required?: boolean;
  description?: string;
  exposeInJobBoardApi?: boolean;
  officeIds?: number[];
  departmentIds?: number[];
}

export interface CustomFieldOptionInput {
  name: string;
  priority?: number;
  externalId?: string;
}

export interface ApprovalRequestInput {
  requestType: 'open_job' | 'offer';
  jobId?: number;
  offerId?: number;
  approvalType?: string;
  requestedByUserId?: number;
  approverGroups?: Array<{
    approverIds: number[];
    requiredCount?: number;
  }>;
}

export interface EEOCListParams extends PaginationParams {
  submittedBefore?: string;
  submittedAfter?: string;
}

export interface DemographicQuestionParams extends PaginationParams {
  demographicQuestionSetId?: number;
}

export interface DemographicAnswerOptionParams extends PaginationParams {
  demographicQuestionId?: number;
}

export interface DemographicAnswerParams extends PaginationParams {
  applicationId?: number;
  createdBefore?: string;
  createdAfter?: string;
}

export interface HiringTeamResponse {
  hiringManagers: HiringTeamMemberResponse[];
  recruiters: HiringTeamMemberResponse[];
  coordinators: HiringTeamMemberResponse[];
  sourcers: HiringTeamMemberResponse[];
}

export interface HiringTeamMemberResponse {
  id: number;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  responsible?: boolean;
}

export interface HiringTeamMemberInput {
  userId: number;
  responsible?: boolean;
}

// =============================================================================
// Greenhouse Client Implementation
// =============================================================================

class GreenhouseClientImpl implements GreenhouseClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    const basicAuth = btoa(`${this.credentials.apiKey}:`);
    const headers: Record<string, string> = {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    };

    if (this.credentials.onBehalfOf) {
      headers['On-Behalf-Of'] = this.credentials.onBehalfOf;
    }

    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 10);
    }

    if (response.status === 401) {
      throw new AuthenticationError('Invalid API key');
    }

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.errors?.[0]?.message || message;
      } catch {
        // Use default message
      }
      throw new CrmApiError(message, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private buildQueryString(params: Record<string, unknown>): string {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          for (const v of value) {
            query.append(key, String(v));
          }
        } else {
          query.append(this.toSnakeCase(key), String(value));
        }
      }
    }
    return query.toString();
  }

  private toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }

  private toCamelCase(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  private transformKeys<T>(obj: unknown): T {
    if (Array.isArray(obj)) {
      return obj.map((item) => this.transformKeys(item)) as T;
    }
    if (obj !== null && typeof obj === 'object') {
      const transformed: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
        transformed[this.toCamelCase(key)] = this.transformKeys(value);
      }
      return transformed as T;
    }
    return obj as T;
  }

  private async paginatedRequest<T>(
    endpoint: string,
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<T>> {
    const queryParams = {
      per_page: params.perPage || 100,
      page: params.page || 1,
      ...params,
    };
    delete (queryParams as Record<string, unknown>).perPage;

    const query = this.buildQueryString(queryParams);
    const url = query ? `${endpoint}?${query}` : endpoint;
    const items = await this.request<T[]>(url);
    const transformedItems = this.transformKeys<T[]>(items);

    return {
      items: transformedItems,
      count: transformedItems.length,
      hasMore: transformedItems.length === (params.perPage || 100),
      page: params.page || 1,
    };
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.request<User[]>('/users?per_page=1');
      return { connected: true, message: 'Connected to Greenhouse' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Jobs
  // ===========================================================================

  async listJobs(params?: JobListParams): Promise<PaginatedResponse<Job>> {
    return this.paginatedRequest<Job>('/jobs', params);
  }

  async getJob(jobId: number): Promise<Job> {
    const data = await this.request<unknown>(`/jobs/${jobId}`);
    return this.transformKeys<Job>(data);
  }

  async createJob(input: JobCreateInput): Promise<Job> {
    const data = await this.request<unknown>('/jobs', {
      method: 'POST',
      body: JSON.stringify({
        template_job_id: input.templateJobId,
        name: input.name,
        requisition_id: input.requisitionId,
        notes: input.notes,
        anywhere: input.anywhere,
        office_ids: input.officeIds,
        department_id: input.departmentId,
        opening_ids: input.openingIds,
        number_of_openings: input.numberOfOpenings,
      }),
    });
    return this.transformKeys<Job>(data);
  }

  async updateJob(jobId: number, input: JobUpdateInput): Promise<Job> {
    const data = await this.request<unknown>(`/jobs/${jobId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: input.name,
        requisition_id: input.requisitionId,
        notes: input.notes,
        anywhere: input.anywhere,
        office_ids: input.officeIds,
        department_id: input.departmentId,
        status: input.status,
        custom_fields: input.customFields,
      }),
    });
    return this.transformKeys<Job>(data);
  }

  async listJobStages(jobId: number): Promise<JobStage[]> {
    const data = await this.request<unknown[]>(`/jobs/${jobId}/stages`);
    return this.transformKeys<JobStage[]>(data);
  }

  async getHiringTeam(jobId: number): Promise<HiringTeamResponse> {
    const data = await this.request<unknown>(`/jobs/${jobId}/hiring_team`);
    return this.transformKeys<HiringTeamResponse>(data);
  }

  async addHiringTeamMember(jobId: number, input: HiringTeamMemberInput): Promise<void> {
    await this.request(`/jobs/${jobId}/hiring_team`, {
      method: 'POST',
      body: JSON.stringify({
        user_id: input.userId,
        responsible: input.responsible,
      }),
    });
  }

  async removeHiringTeamMember(jobId: number, userId: number): Promise<void> {
    await this.request(`/jobs/${jobId}/hiring_team/${userId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Job Openings
  // ===========================================================================

  async listJobOpenings(params?: JobOpeningListParams): Promise<PaginatedResponse<JobOpening>> {
    return this.paginatedRequest<JobOpening>('/job_openings', params);
  }

  async getJobOpening(jobId: number, openingId: number): Promise<JobOpening> {
    const data = await this.request<unknown>(`/jobs/${jobId}/openings/${openingId}`);
    return this.transformKeys<JobOpening>(data);
  }

  async createJobOpenings(input: JobOpeningCreateInput): Promise<JobOpening[]> {
    const data = await this.request<unknown[]>('/job_openings', {
      method: 'POST',
      body: JSON.stringify({
        job_id: input.jobId,
        opening_ids: input.openingIds,
        number_of_openings: input.numberOfOpenings,
        status_offers_only: input.statusOffersOnly,
        target_start_date: input.targetStartDate,
      }),
    });
    return this.transformKeys<JobOpening[]>(data);
  }

  async updateJobOpening(openingId: number, input: JobOpeningUpdateInput): Promise<JobOpening> {
    const data = await this.request<unknown>(`/job_openings/${openingId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        opening_id: input.openingId,
        status: input.status,
        close_reason_id: input.closeReasonId,
        target_start_date: input.targetStartDate,
        custom_fields: input.customFields,
      }),
    });
    return this.transformKeys<JobOpening>(data);
  }

  // ===========================================================================
  // Job Posts
  // ===========================================================================

  async listJobPosts(params?: JobPostListParams): Promise<PaginatedResponse<JobPost>> {
    return this.paginatedRequest<JobPost>('/job_posts', params);
  }

  async getJobPost(jobPostId: number): Promise<JobPost> {
    const data = await this.request<unknown>(`/job_posts/${jobPostId}`);
    return this.transformKeys<JobPost>(data);
  }

  async updateJobPost(jobPostId: number, input: JobPostUpdateInput): Promise<JobPost> {
    const data = await this.request<unknown>(`/job_posts/${jobPostId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: input.title,
        location: input.location,
        content: input.content,
      }),
    });
    return this.transformKeys<JobPost>(data);
  }

  async updateJobPostStatus(jobPostId: number, status: 'live' | 'offline'): Promise<JobPost> {
    const data = await this.request<unknown>(`/job_posts/${jobPostId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return this.transformKeys<JobPost>(data);
  }

  // ===========================================================================
  // Candidates
  // ===========================================================================

  async listCandidates(params?: CandidateListParams): Promise<PaginatedResponse<Candidate>> {
    return this.paginatedRequest<Candidate>('/candidates', params);
  }

  async getCandidate(candidateId: number): Promise<Candidate> {
    const data = await this.request<unknown>(`/candidates/${candidateId}`);
    return this.transformKeys<Candidate>(data);
  }

  async createCandidate(input: CandidateCreateInput): Promise<Candidate> {
    const data = await this.request<unknown>('/candidates', {
      method: 'POST',
      body: JSON.stringify({
        first_name: input.firstName,
        last_name: input.lastName,
        company: input.company,
        title: input.title,
        is_private: input.isPrivate,
        phone_numbers: input.phoneNumbers,
        addresses: input.addresses,
        email_addresses: input.emailAddresses,
        website_addresses: input.websiteAddresses,
        social_media_addresses: input.socialMediaAddresses,
        tags: input.tags,
        custom_fields: input.customFields,
        recruiter_email: input.recruiterEmail,
        coordinator_email: input.coordinatorEmail,
        applications: input.applications?.map((app) => ({
          job_id: app.jobId,
          source_id: app.sourceId,
          referrer: app.referrer,
          initial_stage_id: app.initialStageId,
          attachments: app.attachments?.map((a) => ({
            filename: a.filename,
            type: a.type,
            content: a.content,
            content_type: a.contentType,
            url: a.url,
          })),
        })),
      }),
    });
    return this.transformKeys<Candidate>(data);
  }

  async updateCandidate(candidateId: number, input: CandidateUpdateInput): Promise<Candidate> {
    const data = await this.request<unknown>(`/candidates/${candidateId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        first_name: input.firstName,
        last_name: input.lastName,
        company: input.company,
        title: input.title,
        is_private: input.isPrivate,
        phone_numbers: input.phoneNumbers,
        addresses: input.addresses,
        email_addresses: input.emailAddresses,
        website_addresses: input.websiteAddresses,
        social_media_addresses: input.socialMediaAddresses,
        tags: input.tags,
        custom_fields: input.customFields,
        recruiter_email: input.recruiterEmail,
        coordinator_email: input.coordinatorEmail,
      }),
    });
    return this.transformKeys<Candidate>(data);
  }

  async deleteCandidate(candidateId: number): Promise<void> {
    await this.request(`/candidates/${candidateId}`, { method: 'DELETE' });
  }

  async addCandidateNote(candidateId: number, input: NoteInput): Promise<void> {
    await this.request(`/candidates/${candidateId}/notes`, {
      method: 'POST',
      body: JSON.stringify({
        user_id: input.userId,
        body: input.body,
        visibility: input.visibility,
      }),
    });
  }

  async addCandidateEmail(candidateId: number, input: EmailInput): Promise<void> {
    await this.request(`/candidates/${candidateId}/emails`, {
      method: 'POST',
      body: JSON.stringify({
        user_id: input.userId,
        to: input.to,
        from: input.from,
        cc: input.cc,
        subject: input.subject,
        body: input.body,
      }),
    });
  }

  async addCandidateAttachment(candidateId: number, input: AttachmentInput): Promise<void> {
    await this.request(`/candidates/${candidateId}/attachments`, {
      method: 'POST',
      body: JSON.stringify({
        filename: input.filename,
        type: input.type,
        content: input.content,
        content_type: input.contentType,
        url: input.url,
      }),
    });
  }

  async addCandidateEducation(candidateId: number, input: EducationInput): Promise<void> {
    await this.request(`/candidates/${candidateId}/education`, {
      method: 'POST',
      body: JSON.stringify({
        school_id: input.schoolId,
        school_name: input.schoolName,
        degree_id: input.degreeId,
        degree: input.degree,
        discipline_id: input.disciplineId,
        discipline: input.discipline,
        start_date: input.startDate,
        end_date: input.endDate,
      }),
    });
  }

  async deleteCandidateEducation(candidateId: number, educationId: number): Promise<void> {
    await this.request(`/candidates/${candidateId}/education/${educationId}`, {
      method: 'DELETE',
    });
  }

  async addCandidateEmployment(candidateId: number, input: EmploymentInput): Promise<void> {
    await this.request(`/candidates/${candidateId}/employments`, {
      method: 'POST',
      body: JSON.stringify({
        company_name: input.companyName,
        title: input.title,
        start_date: input.startDate,
        end_date: input.endDate,
      }),
    });
  }

  async deleteCandidateEmployment(candidateId: number, employmentId: number): Promise<void> {
    await this.request(`/candidates/${candidateId}/employments/${employmentId}`, {
      method: 'DELETE',
    });
  }

  async anonymizeCandidate(candidateId: number): Promise<void> {
    await this.request(`/candidates/${candidateId}/anonymize`, { method: 'PUT' });
  }

  async mergeCandidates(primaryCandidateId: number, duplicateCandidateId: number): Promise<void> {
    await this.request('/candidates/merge', {
      method: 'PUT',
      body: JSON.stringify({
        primary_candidate_id: primaryCandidateId,
        duplicate_candidate_id: duplicateCandidateId,
      }),
    });
  }

  async getActivityFeed(candidateId: number): Promise<ActivityFeedItem[]> {
    const data = await this.request<unknown[]>(`/candidates/${candidateId}/activity_feed`);
    return this.transformKeys<ActivityFeedItem[]>(data);
  }

  // ===========================================================================
  // Candidate Tags
  // ===========================================================================

  async listCandidateTags(): Promise<CandidateTag[]> {
    const data = await this.request<unknown[]>('/candidate_tags');
    return this.transformKeys<CandidateTag[]>(data);
  }

  async createCandidateTag(name: string): Promise<CandidateTag> {
    const data = await this.request<unknown>('/candidate_tags', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return this.transformKeys<CandidateTag>(data);
  }

  async deleteCandidateTag(tagId: number): Promise<void> {
    await this.request(`/candidate_tags/${tagId}`, { method: 'DELETE' });
  }

  async addTagToCandidate(candidateId: number, tagId: number): Promise<void> {
    await this.request(`/candidates/${candidateId}/tags/${tagId}`, { method: 'PUT' });
  }

  async removeTagFromCandidate(candidateId: number, tagId: number): Promise<void> {
    await this.request(`/candidates/${candidateId}/tags/${tagId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Applications
  // ===========================================================================

  async listApplications(params?: ApplicationListParams): Promise<PaginatedResponse<Application>> {
    return this.paginatedRequest<Application>('/applications', params);
  }

  async getApplication(applicationId: number): Promise<Application> {
    const data = await this.request<unknown>(`/applications/${applicationId}`);
    return this.transformKeys<Application>(data);
  }

  async createApplication(candidateId: number, input: ApplicationCreateInput): Promise<Application> {
    const data = await this.request<unknown>(`/candidates/${candidateId}/applications`, {
      method: 'POST',
      body: JSON.stringify({
        job_id: input.jobId,
        source_id: input.sourceId,
        referrer: input.referrer,
        initial_stage_id: input.initialStageId,
        attachments: input.attachments?.map((a) => ({
          filename: a.filename,
          type: a.type,
          content: a.content,
          content_type: a.contentType,
          url: a.url,
        })),
        prospect_pool_id: input.prospectPoolId,
        prospect_stage_id: input.prospectStageId,
        prospect_owner_id: input.prospectOwnerId,
      }),
    });
    return this.transformKeys<Application>(data);
  }

  async updateApplication(applicationId: number, input: ApplicationUpdateInput): Promise<Application> {
    const data = await this.request<unknown>(`/applications/${applicationId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        source_id: input.sourceId,
        referrer: input.referrer,
        custom_fields: input.customFields,
      }),
    });
    return this.transformKeys<Application>(data);
  }

  async deleteApplication(applicationId: number): Promise<void> {
    await this.request(`/applications/${applicationId}`, { method: 'DELETE' });
  }

  async advanceApplication(applicationId: number, fromStageId?: number): Promise<void> {
    await this.request(`/applications/${applicationId}/advance`, {
      method: 'POST',
      body: JSON.stringify({ from_stage_id: fromStageId }),
    });
  }

  async moveApplication(applicationId: number, fromStageId: number, toStageId: number): Promise<void> {
    await this.request(`/applications/${applicationId}/move`, {
      method: 'POST',
      body: JSON.stringify({
        from_stage_id: fromStageId,
        to_stage_id: toStageId,
      }),
    });
  }

  async transferApplication(applicationId: number, newJobId: number, newStageId?: number): Promise<void> {
    await this.request(`/applications/${applicationId}/transfer_to_job`, {
      method: 'POST',
      body: JSON.stringify({
        new_job_id: newJobId,
        new_stage_id: newStageId,
      }),
    });
  }

  async rejectApplication(applicationId: number, input?: RejectApplicationInput): Promise<void> {
    await this.request(`/applications/${applicationId}/reject`, {
      method: 'POST',
      body: JSON.stringify({
        rejection_reason_id: input?.rejectionReasonId,
        rejection_email_template_id: input?.rejectionEmailTemplateId,
        notes: input?.notes,
        send_email: input?.sendEmail,
      }),
    });
  }

  async unrejectApplication(applicationId: number): Promise<void> {
    await this.request(`/applications/${applicationId}/unreject`, { method: 'POST' });
  }

  async hireApplication(applicationId: number, input: HireApplicationInput): Promise<void> {
    await this.request(`/applications/${applicationId}/hire`, {
      method: 'POST',
      body: JSON.stringify({
        start_date: input.startDate,
        opening_id: input.openingId,
        close_reason_id: input.closeReasonId,
      }),
    });
  }

  async convertProspect(applicationId: number, jobId: number): Promise<void> {
    await this.request(`/applications/${applicationId}/convert_prospect`, {
      method: 'PATCH',
      body: JSON.stringify({ job_id: jobId }),
    });
  }

  async addApplicationAttachment(applicationId: number, input: AttachmentInput): Promise<void> {
    await this.request(`/applications/${applicationId}/attachments`, {
      method: 'POST',
      body: JSON.stringify({
        filename: input.filename,
        type: input.type,
        content: input.content,
        content_type: input.contentType,
        url: input.url,
      }),
    });
  }

  // ===========================================================================
  // Scheduled Interviews
  // ===========================================================================

  async listScheduledInterviews(params?: ScheduledInterviewListParams): Promise<PaginatedResponse<ScheduledInterview>> {
    return this.paginatedRequest<ScheduledInterview>('/scheduled_interviews', params);
  }

  async getScheduledInterview(interviewId: number): Promise<ScheduledInterview> {
    const data = await this.request<unknown>(`/scheduled_interviews/${interviewId}`);
    return this.transformKeys<ScheduledInterview>(data);
  }

  async createScheduledInterview(input: ScheduledInterviewCreateInput): Promise<ScheduledInterview> {
    const data = await this.request<unknown>('/v2/scheduled_interviews', {
      method: 'POST',
      body: JSON.stringify({
        application_id: input.applicationId,
        interview_id: input.interviewId,
        interviewer_ids: input.interviewerIds,
        organizer_id: input.organizerId,
        start: input.start,
        end: input.end,
        location: input.location,
        external_event_id: input.externalEventId,
        send_notifications: input.sendNotifications,
      }),
    });
    return this.transformKeys<ScheduledInterview>(data);
  }

  async updateScheduledInterview(interviewId: number, input: ScheduledInterviewUpdateInput): Promise<ScheduledInterview> {
    const data = await this.request<unknown>(`/v2/scheduled_interviews/${interviewId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        start: input.start,
        end: input.end,
        location: input.location,
        external_event_id: input.externalEventId,
        interviewer_ids: input.interviewerIds,
        send_notifications: input.sendNotifications,
      }),
    });
    return this.transformKeys<ScheduledInterview>(data);
  }

  async deleteScheduledInterview(interviewId: number): Promise<void> {
    await this.request(`/scheduled_interviews/${interviewId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Scorecards
  // ===========================================================================

  async listScorecards(params?: ScorecardListParams): Promise<PaginatedResponse<Scorecard>> {
    return this.paginatedRequest<Scorecard>('/scorecards', params);
  }

  async getScorecard(scorecardId: number): Promise<Scorecard> {
    const data = await this.request<unknown>(`/scorecards/${scorecardId}`);
    return this.transformKeys<Scorecard>(data);
  }

  async listApplicationScorecards(applicationId: number): Promise<Scorecard[]> {
    const data = await this.request<unknown[]>(`/applications/${applicationId}/scorecards`);
    return this.transformKeys<Scorecard[]>(data);
  }

  // ===========================================================================
  // Offers
  // ===========================================================================

  async listOffers(params?: OfferListParams): Promise<PaginatedResponse<Offer>> {
    return this.paginatedRequest<Offer>('/offers', params);
  }

  async getOffer(offerId: number): Promise<Offer> {
    const data = await this.request<unknown>(`/offers/${offerId}`);
    return this.transformKeys<Offer>(data);
  }

  async listApplicationOffers(applicationId: number): Promise<Offer[]> {
    const data = await this.request<unknown[]>(`/applications/${applicationId}/offers`);
    return this.transformKeys<Offer[]>(data);
  }

  async getCurrentOffer(applicationId: number): Promise<Offer> {
    const data = await this.request<unknown>(`/applications/${applicationId}/offers/current`);
    return this.transformKeys<Offer>(data);
  }

  async updateCurrentOffer(applicationId: number, input: OfferUpdateInput): Promise<Offer> {
    const data = await this.request<unknown>(`/applications/${applicationId}/offers/current`, {
      method: 'PATCH',
      body: JSON.stringify({
        starts_at: input.startsAt,
        custom_fields: input.customFields,
      }),
    });
    return this.transformKeys<Offer>(data);
  }

  // ===========================================================================
  // Sources
  // ===========================================================================

  async listSources(): Promise<Source[]> {
    const data = await this.request<unknown[]>('/sources');
    return this.transformKeys<Source[]>(data);
  }

  // ===========================================================================
  // Rejection Reasons
  // ===========================================================================

  async listRejectionReasons(): Promise<RejectionReason[]> {
    const data = await this.request<unknown[]>('/rejection_reasons');
    return this.transformKeys<RejectionReason[]>(data);
  }

  // ===========================================================================
  // Close Reasons
  // ===========================================================================

  async listCloseReasons(): Promise<CloseReason[]> {
    const data = await this.request<unknown[]>('/close_reasons');
    return this.transformKeys<CloseReason[]>(data);
  }

  // ===========================================================================
  // Departments
  // ===========================================================================

  async listDepartments(): Promise<Department[]> {
    const data = await this.request<unknown[]>('/departments');
    return this.transformKeys<Department[]>(data);
  }

  async getDepartment(departmentId: number): Promise<Department> {
    const data = await this.request<unknown>(`/departments/${departmentId}`);
    return this.transformKeys<Department>(data);
  }

  async createDepartment(input: DepartmentInput): Promise<Department> {
    const data = await this.request<unknown>('/departments', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        parent_id: input.parentId,
        external_id: input.externalId,
      }),
    });
    return this.transformKeys<Department>(data);
  }

  async updateDepartment(departmentId: number, input: DepartmentInput): Promise<Department> {
    const data = await this.request<unknown>(`/departments/${departmentId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: input.name,
        parent_id: input.parentId,
        external_id: input.externalId,
      }),
    });
    return this.transformKeys<Department>(data);
  }

  // ===========================================================================
  // Offices
  // ===========================================================================

  async listOffices(): Promise<Office[]> {
    const data = await this.request<unknown[]>('/offices');
    return this.transformKeys<Office[]>(data);
  }

  async getOffice(officeId: number): Promise<Office> {
    const data = await this.request<unknown>(`/offices/${officeId}`);
    return this.transformKeys<Office>(data);
  }

  async createOffice(input: OfficeInput): Promise<Office> {
    const data = await this.request<unknown>('/offices', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        parent_id: input.parentId,
        location: input.location,
        primary_contact_user_id: input.primaryContactUserId,
        external_id: input.externalId,
      }),
    });
    return this.transformKeys<Office>(data);
  }

  async updateOffice(officeId: number, input: OfficeInput): Promise<Office> {
    const data = await this.request<unknown>(`/offices/${officeId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: input.name,
        parent_id: input.parentId,
        location: input.location,
        primary_contact_user_id: input.primaryContactUserId,
        external_id: input.externalId,
      }),
    });
    return this.transformKeys<Office>(data);
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(params?: UserListParams): Promise<PaginatedResponse<User>> {
    return this.paginatedRequest<User>('/users', params);
  }

  async getUser(userId: number): Promise<User> {
    const data = await this.request<unknown>(`/users/${userId}`);
    return this.transformKeys<User>(data);
  }

  async createUser(input: UserCreateInput): Promise<User> {
    const data = await this.request<unknown>('/users', {
      method: 'POST',
      body: JSON.stringify({
        first_name: input.firstName,
        last_name: input.lastName,
        email: input.email,
        send_email: input.sendEmail,
        disable_user_on_create: input.disableUserOnCreate,
        employee_id: input.employeeId,
        office_ids: input.officeIds,
        department_ids: input.departmentIds,
      }),
    });
    return this.transformKeys<User>(data);
  }

  async updateUser(userId: number, input: UserUpdateInput): Promise<User> {
    const data = await this.request<unknown>(`/v2/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        first_name: input.firstName,
        last_name: input.lastName,
        employee_id: input.employeeId,
        office_ids: input.officeIds,
        department_ids: input.departmentIds,
      }),
    });
    return this.transformKeys<User>(data);
  }

  async disableUser(userId: number): Promise<void> {
    await this.request(`/v2/users/${userId}/disable`, { method: 'PATCH' });
  }

  async enableUser(userId: number): Promise<void> {
    await this.request(`/v2/users/${userId}/enable`, { method: 'PATCH' });
  }

  async getPendingApprovals(userId: number): Promise<ApprovalFlow[]> {
    const data = await this.request<unknown[]>(`/users/${userId}/pending_approvals`);
    return this.transformKeys<ApprovalFlow[]>(data);
  }

  // ===========================================================================
  // User Roles
  // ===========================================================================

  async listUserRoles(): Promise<UserRole[]> {
    const data = await this.request<unknown[]>('/user_roles');
    return this.transformKeys<UserRole[]>(data);
  }

  // ===========================================================================
  // Custom Fields
  // ===========================================================================

  async listCustomFields(fieldType?: string): Promise<CustomField[]> {
    const endpoint = fieldType ? `/custom_fields?field_type=${fieldType}` : '/custom_fields';
    const data = await this.request<unknown[]>(endpoint);
    return this.transformKeys<CustomField[]>(data);
  }

  async getCustomField(customFieldId: number): Promise<CustomField> {
    const data = await this.request<unknown>(`/custom_fields/${customFieldId}`);
    return this.transformKeys<CustomField>(data);
  }

  async createCustomField(input: CustomFieldCreateInput): Promise<CustomField> {
    const data = await this.request<unknown>('/custom_fields', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        field_type: input.fieldType,
        value_type: input.valueType,
        private: input.private,
        required: input.required,
        description: input.description,
        expose_in_job_board_api: input.exposeInJobBoardApi,
        api_only: input.apiOnly,
        office_ids: input.officeIds,
        department_ids: input.departmentIds,
      }),
    });
    return this.transformKeys<CustomField>(data);
  }

  async updateCustomField(customFieldId: number, input: CustomFieldUpdateInput): Promise<CustomField> {
    const data = await this.request<unknown>(`/custom_fields/${customFieldId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: input.name,
        private: input.private,
        required: input.required,
        description: input.description,
        expose_in_job_board_api: input.exposeInJobBoardApi,
        office_ids: input.officeIds,
        department_ids: input.departmentIds,
      }),
    });
    return this.transformKeys<CustomField>(data);
  }

  async deleteCustomField(customFieldId: number): Promise<void> {
    await this.request(`/custom_fields/${customFieldId}`, { method: 'DELETE' });
  }

  async listCustomFieldOptions(customFieldId: number): Promise<CustomFieldOption[]> {
    const data = await this.request<unknown[]>(`/custom_fields/${customFieldId}/options`);
    return this.transformKeys<CustomFieldOption[]>(data);
  }

  async createCustomFieldOption(customFieldId: number, input: CustomFieldOptionInput): Promise<CustomFieldOption> {
    const data = await this.request<unknown>(`/custom_fields/${customFieldId}/options`, {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        priority: input.priority,
        external_id: input.externalId,
      }),
    });
    return this.transformKeys<CustomFieldOption>(data);
  }

  async updateCustomFieldOption(customFieldId: number, optionId: number, input: CustomFieldOptionInput): Promise<CustomFieldOption> {
    const data = await this.request<unknown>(`/custom_fields/${customFieldId}/options/${optionId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: input.name,
        priority: input.priority,
        external_id: input.externalId,
      }),
    });
    return this.transformKeys<CustomFieldOption>(data);
  }

  async deleteCustomFieldOption(customFieldId: number, optionId: number): Promise<void> {
    await this.request(`/custom_fields/${customFieldId}/options/${optionId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Email Templates
  // ===========================================================================

  async listEmailTemplates(): Promise<EmailTemplate[]> {
    const data = await this.request<unknown[]>('/email_templates');
    return this.transformKeys<EmailTemplate[]>(data);
  }

  async getEmailTemplate(templateId: number): Promise<EmailTemplate> {
    const data = await this.request<unknown>(`/email_templates/${templateId}`);
    return this.transformKeys<EmailTemplate>(data);
  }

  // ===========================================================================
  // Approval Flows
  // ===========================================================================

  async listJobApprovalFlows(jobId: number): Promise<ApprovalFlow[]> {
    const data = await this.request<unknown[]>(`/jobs/${jobId}/approval_flows`);
    return this.transformKeys<ApprovalFlow[]>(data);
  }

  async getApprovalFlow(approvalFlowId: number): Promise<ApprovalFlow> {
    const data = await this.request<unknown>(`/approval_flows/${approvalFlowId}`);
    return this.transformKeys<ApprovalFlow>(data);
  }

  async requestApprovals(input: ApprovalRequestInput): Promise<ApprovalFlow> {
    const data = await this.request<unknown>('/approval_flows', {
      method: 'POST',
      body: JSON.stringify({
        request_type: input.requestType,
        job_id: input.jobId,
        offer_id: input.offerId,
        approval_type: input.approvalType,
        requested_by_user_id: input.requestedByUserId,
        approver_groups: input.approverGroups?.map((g) => ({
          approver_ids: g.approverIds,
          required_count: g.requiredCount,
        })),
      }),
    });
    return this.transformKeys<ApprovalFlow>(data);
  }

  // ===========================================================================
  // EEOC Data
  // ===========================================================================

  async listEEOCData(params?: EEOCListParams): Promise<PaginatedResponse<EEOCData>> {
    return this.paginatedRequest<EEOCData>('/eeoc', params);
  }

  async getApplicationEEOC(applicationId: number): Promise<EEOCData> {
    const data = await this.request<unknown>(`/applications/${applicationId}/eeoc`);
    return this.transformKeys<EEOCData>(data);
  }

  // ===========================================================================
  // Demographic Data
  // ===========================================================================

  async listDemographicQuestionSets(): Promise<DemographicQuestionSet[]> {
    const data = await this.request<unknown[]>('/demographic_question_sets');
    return this.transformKeys<DemographicQuestionSet[]>(data);
  }

  async getDemographicQuestionSet(setId: number): Promise<DemographicQuestionSet> {
    const data = await this.request<unknown>(`/demographic_question_sets/${setId}`);
    return this.transformKeys<DemographicQuestionSet>(data);
  }

  async listDemographicQuestions(params?: DemographicQuestionParams): Promise<DemographicQuestion[]> {
    const query = params?.demographicQuestionSetId
      ? `?demographic_question_set_id=${params.demographicQuestionSetId}`
      : '';
    const data = await this.request<unknown[]>(`/demographic_questions${query}`);
    return this.transformKeys<DemographicQuestion[]>(data);
  }

  async getDemographicQuestion(questionId: number): Promise<DemographicQuestion> {
    const data = await this.request<unknown>(`/demographic_questions/${questionId}`);
    return this.transformKeys<DemographicQuestion>(data);
  }

  async listDemographicAnswerOptions(params?: DemographicAnswerOptionParams): Promise<DemographicAnswerOption[]> {
    const query = params?.demographicQuestionId
      ? `?demographic_question_id=${params.demographicQuestionId}`
      : '';
    const data = await this.request<unknown[]>(`/demographic_answer_options${query}`);
    return this.transformKeys<DemographicAnswerOption[]>(data);
  }

  async getDemographicAnswerOption(optionId: number): Promise<DemographicAnswerOption> {
    const data = await this.request<unknown>(`/demographic_answer_options/${optionId}`);
    return this.transformKeys<DemographicAnswerOption>(data);
  }

  async listDemographicAnswers(params?: DemographicAnswerParams): Promise<DemographicAnswer[]> {
    const queryParts: string[] = [];
    if (params?.applicationId) queryParts.push(`application_id=${params.applicationId}`);
    if (params?.createdBefore) queryParts.push(`created_before=${params.createdBefore}`);
    if (params?.createdAfter) queryParts.push(`created_after=${params.createdAfter}`);
    const query = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const data = await this.request<unknown[]>(`/demographic_answers${query}`);
    return this.transformKeys<DemographicAnswer[]>(data);
  }

  async getDemographicAnswer(answerId: number): Promise<DemographicAnswer> {
    const data = await this.request<unknown>(`/demographic_answers/${answerId}`);
    return this.transformKeys<DemographicAnswer>(data);
  }

  // ===========================================================================
  // Prospect Pools
  // ===========================================================================

  async listProspectPools(): Promise<ProspectPool[]> {
    const data = await this.request<unknown[]>('/prospect_pools');
    return this.transformKeys<ProspectPool[]>(data);
  }

  async getProspectPool(poolId: number): Promise<ProspectPool> {
    const data = await this.request<unknown>(`/prospect_pools/${poolId}`);
    return this.transformKeys<ProspectPool>(data);
  }

  // ===========================================================================
  // Education Reference Data
  // ===========================================================================

  async listDegrees(): Promise<Degree[]> {
    const data = await this.request<unknown[]>('/degrees');
    return this.transformKeys<Degree[]>(data);
  }

  async listDisciplines(): Promise<Discipline[]> {
    const data = await this.request<unknown[]>('/disciplines');
    return this.transformKeys<Discipline[]>(data);
  }

  async listSchools(): Promise<School[]> {
    const data = await this.request<unknown[]>('/schools');
    return this.transformKeys<School[]>(data);
  }

  // ===========================================================================
  // Tracking Links
  // ===========================================================================

  async getTrackingLink(token: string): Promise<TrackingLink> {
    const data = await this.request<unknown>(`/tracking_links/${token}`);
    return this.transformKeys<TrackingLink>(data);
  }
}

// =============================================================================
// Factory Function
// =============================================================================

export function createGreenhouseClient(credentials: TenantCredentials): GreenhouseClient {
  return new GreenhouseClientImpl(credentials);
}
