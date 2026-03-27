import type { ObjectId } from "mongodb";

export type UserRole =
  | "student"
  | "teacher"
  | "school_admin"
  | "district_admin"
  | "parent";

export type SpaceType = "tutor" | "quiz" | "discussion" | "creative" | "game";

export interface UserDoc {
  _id: ObjectId;
  /** Set for Google or legacy accounts; omitted for password-only users. */
  googleId?: string;
  /** bcrypt hash for credentials sign-in. */
  passwordHash?: string;
  email: string;
  name: string;
  role: UserRole;
  schoolId: ObjectId;
  districtId: ObjectId;
  grade?: number;
  parentIds?: ObjectId[];
  childIds?: ObjectId[];
  preferences?: { language?: string; accessibility?: Record<string, unknown> };
  createdAt: Date;
  lastActive: Date;
  isActive: boolean;
  coppaConsent?: { obtained: boolean; date?: Date; method?: string };
  image?: string | null;
  /** When true, user must set a new password before using the app (middleware). */
  mustChangePassword?: boolean;
}

export interface SchoolDoc {
  _id: ObjectId;
  name: string;
  districtId: ObjectId;
  address?: string;
  principalId?: ObjectId;
  grades?: string[];
  settings?: Record<string, unknown>;
  createdAt: Date;
}

export interface DistrictDoc {
  _id: ObjectId;
  name: string;
  createdAt: Date;
}

/** Teacher-owned roster; unioned with Space assignedStudents for "my students". */
export interface ClassDoc {
  _id: ObjectId;
  schoolId: ObjectId;
  districtId: ObjectId;
  teacherId: ObjectId;
  name: string;
  description?: string;
  studentIds: ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SpaceSettings {
  allowFileUploads: boolean;
  sessionTimeLimit: number;
  language: string;
  readingLevel: "auto" | "grade-level" | "simplified" | "advanced";
  tone: string;
  maxResponseLength: number;
}

export interface SpaceDoc {
  _id: ObjectId;
  title: string;
  description: string;
  createdBy: ObjectId;
  schoolId: ObjectId;
  systemPrompt: string;
  subjectArea: string;
  gradeLevel: string;
  type: SpaceType;
  settings: SpaceSettings;
  assignedStudents: ObjectId[];
  joinCode: string;
  qrCodeUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  flagged?: boolean;
  flagReason?: string;
  reactions?: string[];
}

export interface SafetyFlag {
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  timestamp: Date;
  reviewed?: boolean;
  reviewedBy?: ObjectId;
  reviewedAt?: Date;
}

export interface ConversationDoc {
  _id: ObjectId;
  spaceId: ObjectId;
  studentId: ObjectId;
  teacherId: ObjectId;
  schoolId: ObjectId;
  messages: ConversationMessage[];
  safetyFlags: SafetyFlag[];
  sessionStart: Date;
  sessionEnd?: Date;
  totalMessages: number;
  engagementScore?: number;
  learningSignals?: {
    questionsAsked?: number;
    conceptsEngaged?: string[];
    breakthroughMoments?: string[];
    strugglePoints?: string[];
  };
  sessionInsight?: Record<string, unknown>;
  createdAt: Date;
}

export interface LessonDoc {
  _id: ObjectId;
  teacherId: ObjectId;
  schoolId: ObjectId;
  title: string;
  subject: string;
  gradeLevel: string;
  objectives: string[];
  content: string;
  attachments: ObjectId[];
  linkedSpaceId?: ObjectId;
  standards: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AssessmentQuestion {
  text: string;
  type: "multiple-choice" | "short-answer" | "true-false";
  options: string[];
  correctAnswer: string;
  points: number;
}

export interface AssessmentDoc {
  _id: ObjectId;
  teacherId: ObjectId;
  title: string;
  type: "quiz" | "rubric" | "exit-ticket" | "formative";
  questions: AssessmentQuestion[];
  linkedSpaceId?: ObjectId;
  createdAt: Date;
}

export interface SafetyAlertDoc {
  _id: ObjectId;
  conversationId?: ObjectId;
  gpsConversationId?: ObjectId;
  studentId: ObjectId;
  schoolId: ObjectId;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  triggerMessage: string;
  context: string[];
  status: "unreviewed" | "in-progress" | "resolved" | "escalated";
  assignedTo?: ObjectId;
  notes?: string;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface AuditLogDoc {
  _id: ObjectId;
  action: string;
  performedBy: ObjectId;
  targetUserId?: ObjectId;
  resourceType: string;
  resourceId?: ObjectId;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  details?: Record<string, unknown>;
}

export interface GpsChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  flagged?: boolean;
  flagType?: string | null;
  flagSeverity?: string | null;
  feedback?: "thumbs_up" | "thumbs_down" | null;
  edited?: boolean;
  editedAt?: Date | null;
  topics?: string[];
}

export interface GpsChatConversationDoc {
  _id: ObjectId;
  studentId?: ObjectId;
  userId: ObjectId;
  schoolId: ObjectId;
  districtId: ObjectId;
  title: string;
  messages: GpsChatMessage[];
  totalMessages: number;
  jailbreakAttempts: number;
  flagCount: number;
  status: "active" | "locked" | "archived";
  lockedUntil?: Date | null;
  lockedReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
  lastMessageAt: Date;
  topicTags?: string[];
}

export interface GpsChatFlagDoc {
  _id: ObjectId;
  conversationId: ObjectId;
  messageId: string;
  studentId: ObjectId;
  schoolId: ObjectId;
  districtId: ObjectId;
  type: string;
  severity: string;
  triggerContent: string;
  aiClassification?: Record<string, unknown>;
  status: string;
  reviewedBy?: ObjectId | null;
  reviewedAt?: Date | null;
  notes?: string;
  createdAt: Date;
}

export interface GpsChatRestrictionDoc {
  _id: ObjectId;
  studentId: ObjectId;
  type: "suspended" | "spaces_only" | "monitored";
  reason: string;
  imposedBy: ObjectId;
  startDate: Date;
  endDate?: Date | null;
  isActive: boolean;
  createdAt: Date;
}
