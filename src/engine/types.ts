export type OptionLabel = 'A' | 'B' | 'C' | 'D';
export type Severity = 'LOW' | 'MODERATE' | 'HIGH_CRITICAL';
export type GlobalFlag = 'NO_VENDORS' | 'NO_CLOUD' | 'SOLE_PROPRIETOR' | 'NO_BACKUPS';
export type Sector = 'RETAIL' | 'SOFTWARE' | 'FACTORY';
export type Module = 'GENERAL' | Sector;

export interface UserInfo {
  personName: string;
  designation: string;
  companyName: string;
  companyType: Sector | null;
  isExpertReview: boolean;
}

export interface CapabilitySkipMeta {
  missingCapability: string;
  whySkipped: string;
  futureNote?: string;
}

export interface ActionableItem {
  id: string;
  description: string;
  severity: Severity;
  severityPoints: number;
  cost: string;
  nistMapping: string;
  resilienceMetric: string;
}

export interface OptionModel {
  label: OptionLabel;
  text: string;
  points: number;
  setsFlag?: GlobalFlag;
  internalSkipTrigger?: number[];
  immediateActionableIds: string[];
  futureActionableIds: string[];
  /** When selected: 0 earned, 0 max marks, excluded from posture denominator */
  capabilitySkip?: boolean;
  capabilitySkipMeta?: CapabilitySkipMeta;
}

export interface QuestionModel {
  id: number;
  phase: string;
  title: string;
  text: string;
  nistMapping: string;
  resilienceMetric: string;
  isMultiSelect?: boolean;
  options: OptionModel[];
  skipIfFlags: GlobalFlag[];
}

export interface SkipRecord {
  module: Module;
  questionId: number;
  reason: string;
  triggeredBy: string;
}

export interface QuestionResponseRecord {
  module: Module;
  questionId: number;
  phase: string;
  title: string;
  status: 'answered' | 'skipped';
  skipReason?: string;
  triggeredBy?: string;
  selectedLabels?: OptionLabel[];
  selectedText?: string;
  pointsEarned: number;
  maxMarks: number;
  triggeredActionableIds?: string[];
  futureGroupId?: string;
}

export interface FutureCapabilityGroup {
  id: string;
  missingCapability: string;
  whySkipped: string;
  triggerModule: Module;
  triggerQuestionId: number;
  triggerQuestionTitle: string;
  triggerAnswerLabel: OptionLabel;
  triggerAnswerText: string;
  futureNote?: string;
  controls: ActionableItem[];
}

export interface FinalReport {
  earnedMarks: number;
  maxMarks: number;
  /** @deprecated alias for earnedMarks */
  score: number;
  percentage: number;
  tier: number;
  tierLabel: string;
  immediateActionables: ActionableItem[];
  futureCapabilityGroups: FutureCapabilityGroup[];
  responses: QuestionResponseRecord[];
}

export interface ExpertReport {
  retail: FinalReport;
  software: FinalReport;
  factory: FinalReport;
}

export interface ExpertReviewFields {
  comments?: string;
  suggestions?: string;
  observations?: string;
}

export interface CategoryReview extends ExpertReviewFields {
  overallReview?: string;
}

export interface OverallExpertReview extends ExpertReviewFields {
  overallToolReview?: string;
  expertRecommendation?: string;
  validationNotes?: string;
}

export type ModuleSkipMap = Record<Module, Set<number>>;

export interface AssessmentState {
  userInfo: UserInfo | null;
  activeFlags: Set<GlobalFlag>;
  internalSkipsByModule: ModuleSkipMap;
  answers: Record<number, OptionLabel | OptionLabel[]>;
  skippedIdsByModule: ModuleSkipMap;
  skipRecords: SkipRecord[];
  currentQuestionId: number;
  currentModule: Module;
  immediateActionables: ActionableItem[];
  futureCapabilityGroups: FutureCapabilityGroup[];
  expertQuestionReviews: Record<string, ExpertReviewFields>;
  categoryReviews: Partial<Record<Module, CategoryReview>>;
  overallExpertReview: OverallExpertReview;
}

export interface ScoreDiagnosticRow {
  module: Module;
  questionId: number;
  title: string;
  maxPossible: number;
  expectedMax: number;
  actualEarned: number;
  status: string;
  notes: string;
}
