export type PhaseStatus =
  | 'NOT STARTED'
  | 'IN PROGRESS'
  | 'BLOCKED'
  | 'NEEDS USER DECISION'
  | 'VERIFICATION'
  | 'ACCEPTED'
  | 'DEFERRED';

export type DecisionStatus = 'PENDING' | 'DECIDED' | 'DEFERRED' | 'SUPERSEDED';

export type FeatureDecisionState =
  | 'UNDECIDED / PRESERVE'
  | 'KEEP'
  | 'MODIFY'
  | 'REPLACE'
  | 'REMOVE'
  | 'DISABLE'
  | 'DEFER';

export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type RiskStatus = 'Open' | 'Mitigated' | 'Accepted Residual' | 'Closed';

export type VerificationStatus =
  | 'PASS'
  | 'FAIL'
  | 'BLOCKED'
  | 'NOT VERIFIED'
  | 'NOT APPLICABLE';

export interface PhaseCriterion {
  id: string;
  label: string;
  done: boolean;
}

export interface PhaseRecord {
  number: number;
  name: string;
  goal: string;
  status: PhaseStatus;
  exitEvidenceSummary: string;
  workSteps: string[];
  exitCriteria: PhaseCriterion[];
  notes: string;
}

export interface DecisionRecord {
  id: string;
  topic: string;
  optionsToEvaluate: string[];
  userChoice: string;
  status: DecisionStatus;
  decidedDate: string;
  scope: string;
  adrPath: string;
  rationale: string;
}

export interface FeatureRecord {
  id: string;
  name: string;
  behaviorAndPaths: string;
  dependenciesAndPermissions: string;
  decision: FeatureDecisionState;
  scopeNotes: string;
  decidedDate: string;
  impactChecklistCompleted: boolean[];
}

export interface RiskRecord {
  id: string;
  risk: string;
  level: RiskLevel;
  mitigation: string;
  status: RiskStatus;
  evidence: string;
}

export interface BaselineEvidence {
  forkRepoUrl: string;
  branch: string;
  upstreamCommitSha: string;
  forkCommitSha: string;
  jdkVersion: string;
  gradleVersion: string;
  androidSdkVersion: string;
  assembleDebugStatus: VerificationStatus;
  unitTestStatus: VerificationStatus;
  baselineSummary: string;
}

export interface HandoffState {
  date: string;
  phaseWorkItem: string;
  branchCommit: string;
  done: string;
  verification: string;
  diffReview: string;
  statusBoardNote: string;
  userDecisionsNeeded: string;
  risksBlockers: string;
  nextItem: string;
  architectureMap: string;
}

export interface WorkItemDraft {
  id: string;
  title: string;
  phase: string;
  requirements: string;
  features: string;
  decisions: string;
  problemValue: string;
  currentBehavior: string;
  desiredBehavior: string;
  inScope: string;
  outOfScope: string;
  filesToInspect: string;
  expectedFilesToChange: string;
  dependencies: string;
  securityImpact: string;
  approvalRequired: string;
  acceptanceCriteria: string;
  verificationCommands: string;
  rollback: string;
}

export interface AgentPrompt {
  id: string;
  section: string;
  title: string;
  whenToUse: string;
  body: string;
}

export interface CapabilityLevel {
  level: number;
  capabilities: string;
  posture: string;
}

export interface PlanState {
  phases: PhaseRecord[];
  decisions: DecisionRecord[];
  features: FeatureRecord[];
  risks: RiskRecord[];
  baseline: BaselineEvidence;
  handoff: HandoffState;
  workItem: WorkItemDraft;
}
