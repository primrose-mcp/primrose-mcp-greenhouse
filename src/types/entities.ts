/**
 * Greenhouse Harvest API Entity Types
 *
 * Type definitions for all Greenhouse API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items per page (max 500) */
  perPage?: number;
  /** Page number (1-indexed) */
  page?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
  hasMore: boolean;
  page?: number;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';

// =============================================================================
// Jobs
// =============================================================================

export interface Job {
  id: number;
  name: string;
  requisitionId?: string;
  status: 'open' | 'closed' | 'draft';
  confidential: boolean;
  departments: Department[];
  offices: Office[];
  customFields?: Record<string, unknown>;
  openedAt?: string;
  closedAt?: string;
  notes?: string;
  hiringTeam?: HiringTeamMember[];
  openings?: JobOpening[];
  createdAt?: string;
  updatedAt?: string;
}

export interface HiringTeamMember {
  id: number;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  responsible?: boolean;
}

export interface JobOpening {
  id: number;
  openingId?: string;
  status: 'open' | 'closed';
  openedAt?: string;
  closedAt?: string;
  applicationId?: number;
  closeReason?: CloseReason;
}

export interface CloseReason {
  id: number;
  name: string;
}

export interface JobStage {
  id: number;
  name: string;
  priority?: number;
  interviews?: Interview[];
}

export interface Interview {
  id: number;
  name: string;
  schedulable?: boolean;
  interviewKit?: {
    id: number;
    content?: string;
    questions?: InterviewQuestion[];
  };
  interviewers?: Interviewer[];
}

export interface InterviewQuestion {
  id: number;
  question: string;
}

export interface Interviewer {
  id: number;
  name: string;
  email: string;
}

// =============================================================================
// Candidates
// =============================================================================

export interface Candidate {
  id: number;
  firstName: string;
  lastName: string;
  company?: string;
  title?: string;
  isPrivate?: boolean;
  canEmail?: boolean;
  emailAddresses: EmailAddress[];
  phoneNumbers: PhoneNumber[];
  addresses: Address[];
  websiteAddresses: WebsiteAddress[];
  socialMediaAddresses: SocialMediaAddress[];
  educations: Education[];
  employments: Employment[];
  linkedinProfiles?: LinkedInProfile[];
  tags: string[];
  applications: Application[];
  attachments?: Attachment[];
  customFields?: Record<string, unknown>;
  keyed_custom_fields?: Record<string, KeyedCustomField>;
  recruiter?: User;
  coordinator?: User;
  createdAt: string;
  updatedAt: string;
  lastActivity?: string;
  photoUrl?: string;
}

export interface EmailAddress {
  value: string;
  type: 'personal' | 'work' | 'other';
}

export interface PhoneNumber {
  value: string;
  type: 'home' | 'work' | 'mobile' | 'other';
}

export interface Address {
  value: string;
  type: 'home' | 'work' | 'other';
}

export interface WebsiteAddress {
  value: string;
  type: 'personal' | 'company' | 'portfolio' | 'blog' | 'other';
}

export interface SocialMediaAddress {
  value: string;
}

export interface LinkedInProfile {
  publicId?: string;
  canonicalUrl?: string;
}

export interface Education {
  id: number;
  schoolId?: number;
  schoolName?: string;
  degreeId?: number;
  degree?: string;
  disciplineId?: number;
  discipline?: string;
  startDate?: string;
  endDate?: string;
}

export interface Employment {
  id: number;
  companyName?: string;
  title?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
}

export interface Attachment {
  filename: string;
  url: string;
  type: 'resume' | 'cover_letter' | 'admin_only' | 'take_home_test' | 'offer_packet' | 'other';
  createdAt?: string;
}

export interface KeyedCustomField {
  name: string;
  type: string;
  value: unknown;
}

// =============================================================================
// Applications
// =============================================================================

export interface Application {
  id: number;
  candidateId: number;
  prospect: boolean;
  appliedAt?: string;
  rejectedAt?: string;
  lastActivityAt?: string;
  location?: ApplicationLocation;
  source?: Source;
  creditedTo?: User;
  rejectionReason?: RejectionReason;
  rejectionDetails?: RejectionDetails;
  jobs: ApplicationJob[];
  jobPostId?: number;
  status: 'active' | 'rejected' | 'hired' | 'converted';
  currentStage?: JobStage;
  answers?: ApplicationAnswer[];
  prospectDetail?: ProspectDetail;
  customFields?: Record<string, unknown>;
  keyed_custom_fields?: Record<string, KeyedCustomField>;
  attachments?: Attachment[];
}

export interface ApplicationLocation {
  address?: string;
}

export interface ApplicationJob {
  id: number;
  name: string;
}

export interface ApplicationAnswer {
  question: string;
  answer: string;
}

export interface ProspectDetail {
  prospectPool?: ProspectPool;
  prospectStage?: ProspectStage;
  prospectOwner?: User;
}

export interface ProspectPool {
  id: number;
  name: string;
}

export interface ProspectStage {
  id: number;
  name: string;
}

// =============================================================================
// Sources
// =============================================================================

export interface Source {
  id: number;
  publicName: string;
  type?: SourceType;
}

export type SourceType = {
  id: number;
  name: string;
};

// =============================================================================
// Rejection
// =============================================================================

export interface RejectionReason {
  id: number;
  name: string;
  type?: {
    id: number;
    name: string;
  };
}

export interface RejectionDetails {
  customFields?: Record<string, unknown>;
  keyed_custom_fields?: Record<string, KeyedCustomField>;
}

// =============================================================================
// Scheduled Interviews
// =============================================================================

export interface ScheduledInterview {
  id: number;
  applicationId: number;
  externalEventId?: string;
  start?: InterviewTime;
  end?: InterviewTime;
  location?: string;
  videoConferencingUrl?: string;
  status: 'scheduled' | 'awaiting_feedback' | 'complete';
  createdAt?: string;
  updatedAt?: string;
  interview?: Interview;
  interviewers: InterviewerAssignment[];
  organizer?: User;
}

export interface InterviewTime {
  dateTime: string;
}

export interface InterviewerAssignment {
  id: number;
  name: string;
  email: string;
  scorecard_id?: number;
}

// =============================================================================
// Scorecards
// =============================================================================

export interface Scorecard {
  id: number;
  updatedAt: string;
  createdAt: string;
  interview: string;
  interviewStep?: {
    id: number;
    name: string;
  };
  candidate?: {
    id: number;
    firstName: string;
    lastName: string;
  };
  submittedBy?: User;
  overallRecommendation: 'definitely_not' | 'no' | 'yes' | 'strong_yes' | 'no_decision';
  submittedAt?: string;
  attributes?: ScorecardAttribute[];
  ratings?: Record<string, string>;
  questions?: ScorecardQuestion[];
  interviewer?: User;
  applicationId?: number;
}

export interface ScorecardAttribute {
  name: string;
  type: string;
  note?: string;
  rating: string;
}

export interface ScorecardQuestion {
  id: number;
  question: string;
  answer?: string;
}

// =============================================================================
// Offers
// =============================================================================

export interface Offer {
  id: number;
  version: number;
  applicationId: number;
  jobId: number;
  candidateId: number;
  opening?: JobOpening;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
  resolvedAt?: string;
  startsAt?: string;
  status: 'unresolved' | 'accepted' | 'rejected' | 'deprecated';
  customFields?: Record<string, unknown>;
  keyed_custom_fields?: Record<string, KeyedCustomField>;
}

// =============================================================================
// Departments
// =============================================================================

export interface Department {
  id: number;
  name: string;
  parentId?: number;
  parentDepartmentExternalId?: string;
  childIds?: number[];
  childDepartmentExternalIds?: string[];
  externalId?: string;
}

// =============================================================================
// Offices
// =============================================================================

export interface Office {
  id: number;
  name: string;
  location?: OfficeLocation;
  primaryContactUserId?: number;
  parentId?: number;
  parentOfficeExternalId?: string;
  childIds?: number[];
  childOfficeExternalIds?: string[];
  externalId?: string;
}

export interface OfficeLocation {
  name?: string;
}

// =============================================================================
// Users
// =============================================================================

export interface User {
  id: number;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  primaryEmailAddress?: string;
  updatedAt?: string;
  createdAt?: string;
  disabled?: boolean;
  siteAdmin?: boolean;
  employeeId?: string;
  linkedCandidateIds?: number[];
  offices?: Office[];
  departments?: Department[];
}

// =============================================================================
// Custom Fields
// =============================================================================

export interface CustomField {
  id: number;
  name: string;
  fieldType: 'job' | 'candidate' | 'application' | 'offer' | 'opening' | 'rejection_question' | 'referral_question' | 'user_attribute';
  priority?: number;
  valueType: 'short_text' | 'long_text' | 'yes_no' | 'single_select' | 'multi_select' | 'currency' | 'currency_range' | 'number' | 'number_range' | 'date' | 'url' | 'user';
  private?: boolean;
  required?: boolean;
  requireApproval?: boolean;
  triggerNewVersion?: boolean;
  nameKey?: string;
  description?: string;
  exposeInJobBoardApi?: boolean;
  apiOnly?: boolean;
  offices?: Office[];
  departments?: Department[];
  templateTokenString?: string;
  customFieldOptions?: CustomFieldOption[];
}

export interface CustomFieldOption {
  id: number;
  name: string;
  priority?: number;
  externalId?: string;
}

// =============================================================================
// Activity Feed
// =============================================================================

export interface ActivityFeedItem {
  id: number;
  createdAt: string;
  subject: string;
  body?: string;
  user?: User;
  private?: boolean;
  visibility?: 'admin_only' | 'private' | 'public';
}

// =============================================================================
// Email Templates
// =============================================================================

export interface EmailTemplate {
  id: number;
  name: string;
  description?: string;
  default?: boolean;
  updatedAt?: string;
  createdAt?: string;
  type: string;
  from?: string;
  cc?: string[];
  body?: string;
  htmlBody?: string;
  user?: User;
}

// =============================================================================
// Job Posts
// =============================================================================

export interface JobPost {
  id: number;
  title: string;
  location?: JobPostLocation;
  updatedAt?: string;
  createdAt?: string;
  live: boolean;
  firstPublishedAt?: string;
  jobId: number;
  content?: string;
  internalContent?: string;
  updatedBy?: User;
  externalUrl?: string;
  internal?: boolean;
  external?: boolean;
  active?: boolean;
  demographic_question_set_id?: number;
  questions?: JobPostQuestion[];
}

export interface JobPostLocation {
  id?: number;
  name: string;
  office_id?: number;
}

export interface JobPostQuestion {
  required?: boolean;
  private?: boolean;
  label: string;
  name: string;
  type: string;
  values?: string[];
  description?: string;
}

// =============================================================================
// Candidate Tags
// =============================================================================

export interface CandidateTag {
  id: number;
  name: string;
}

// =============================================================================
// Approval Flows
// =============================================================================

export interface ApprovalFlow {
  id: number;
  offerApprovalType?: string;
  jobId: number;
  jobName?: string;
  requestedByUserId?: number;
  approvalStatus: 'pending' | 'approved' | 'rejected' | 'not_required';
  approvalType?: string;
  version?: number;
  sequential?: boolean;
  approverGroups?: ApproverGroup[];
}

export interface ApproverGroup {
  id: number;
  priority: number;
  jobId?: number;
  offerApprovalId?: number;
  createdAt?: string;
  resolvedAt?: string;
  resolved?: boolean;
  approvers?: Approver[];
}

export interface Approver {
  id: number;
  groupId: number;
  userId: number;
  name?: string;
  email?: string;
  priorityLevel?: number;
  responseStatus?: 'pending' | 'approved' | 'rejected';
  respondedAt?: string;
}

// =============================================================================
// EEOC Data
// =============================================================================

export interface EEOCData {
  applicationId: number;
  candidateId: number;
  race?: EEOCValue;
  gender?: EEOCValue;
  veteranStatus?: EEOCValue;
  disability?: EEOCValue;
  submittedAt?: string;
}

export interface EEOCValue {
  id: number;
  description: string;
}

// =============================================================================
// Demographic Data
// =============================================================================

export interface DemographicQuestionSet {
  id: number;
  title: string;
  description?: string;
  active?: boolean;
}

export interface DemographicQuestion {
  id: number;
  active?: boolean;
  demographicQuestionSetId: number;
  name?: string;
  translations?: DemographicQuestionTranslation[];
  requiredByLaw?: boolean;
  answerType?: 'single_select' | 'multi_select' | 'free_form';
}

export interface DemographicQuestionTranslation {
  language: string;
  name: string;
}

export interface DemographicAnswerOption {
  id: number;
  freeForm?: boolean;
  active?: boolean;
  demographicQuestionId: number;
  translations?: DemographicAnswerOptionTranslation[];
}

export interface DemographicAnswerOptionTranslation {
  language: string;
  name: string;
}

export interface DemographicAnswer {
  id: number;
  freeFormText?: string;
  applicationId: number;
  demographicQuestionId: number;
  demographicAnswerOptionId?: number;
  createdAt?: string;
  updatedAt?: string;
}

// =============================================================================
// Tracking Links
// =============================================================================

export interface TrackingLink {
  id: number;
  token: string;
  createdAt?: string;
  relatedPostId?: number;
  relatedPostType?: string;
  jobId?: number;
  jobPostId?: number;
  jobName?: string;
  source?: Source;
}

// =============================================================================
// User Roles
// =============================================================================

export interface UserRole {
  id: number;
  name: string;
}

// =============================================================================
// Degrees and Disciplines
// =============================================================================

export interface Degree {
  id: number;
  name: string;
  priority?: number;
}

export interface Discipline {
  id: number;
  name: string;
  priority?: number;
}

export interface School {
  id: number;
  name: string;
  priority?: number;
}
