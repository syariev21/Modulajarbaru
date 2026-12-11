export type NavSection = 'generator' | 'history' | 'profile' | 'settings' | 'license' | 'admin';

export type DocType = 'modul_ajar' | 'asesmen' | 'lkpd' | 'rapor';

export type EducationLevel = 'SD/MI' | 'SMP/MTs' | 'SMA/MA' | 'SMK';

export interface TeacherProfile {
  teacherName: string;
  email: string;
  nipOrNuptk: string;
  schoolName: string;
  educationLevel: EducationLevel;
  defaultPhaseClass: string;
  principalName: string;
  principalNip: string;
  city: string;
  academicYear: string;
}

export type AIProvider = 'gemini' | 'groq';

export interface AISettings {
  provider: AIProvider;
  geminiApiKey: string;
  geminiModel: string;
  groqApiKey: string;
  groqModel: string;
}

export interface LicenseState {
  isPro: boolean;
  isAdmin: boolean;
  trialUsed: number;
  trialLimit: number;
  activatedCode?: string;
  activatedAt?: string;
}

export interface AdminCodeRecord {
  id: string;
  code: string;
  buyerNote: string;
  createdAt: string;
}

export interface ModulAjarInput {
  phaseClass: string;
  subject: string;
  topic: string;
  timeAllocation: string;
  learningModel: string;
  additionalNotes: string;
}

export interface AsesmenInput {
  phaseClass: string;
  subject: string;
  topic: string;
  questionType: string;
  questionCount: number;
  difficulty: string;
}

export interface LkpdInput {
  phaseClass: string;
  subject: string;
  topic: string;
  activityType: 'Individu' | 'Kelompok';
  activityGoal: string;
}

export interface RaporInput {
  subject: string;
  phaseClass: string;
  learningObjectives: string;
  studentsRaw: string;
}

export interface ModulAjarData {
  title: string;
  subject: string;
  phaseClass: string;
  topic: string;
  timeAllocation: string;
  learningModel: string;
  initialCompetency: string;
  pancasilaProfile: string[];
  facilities: string[];
  learningObjectives: string[];
  meaningfulUnderstanding: string;
  triggerQuestions: string[];
  steps: {
    opening: {
      duration: string;
      activities: string[];
    };
    core: {
      duration: string;
      syntaxPhase: string;
      activities: string[];
      differentiation: {
        content: string;
        process: string;
        product: string;
      };
    };
    closing: {
      duration: string;
      activities: string[];
    };
  };
  assessment: {
    diagnostic: string;
    formative: string;
    summative: string;
  };
  enrichmentAndRemedial: {
    enrichment: string;
    remedial: string;
  };
}

export interface AsesmenData {
  title: string;
  subject: string;
  phaseClass: string;
  topic: string;
  questionType: string;
  difficulty: string;
  blueprint: {
    no: number;
    indicator: string;
    cognitiveLevel: string;
    form: string;
    questionNumbers: string;
  }[];
  questions: {
    no: number;
    stem: string;
    options?: string[];
    answerKey: string;
    explanation: string;
  }[];
  kktpRubric: {
    criteria: string;
    needsGuidance: string;
    sufficient: string;
    good: string;
    veryGood: string;
  }[];
}

export interface LkpdData {
  title: string;
  subject: string;
  phaseClass: string;
  topic: string;
  activityType: string;
  activityGoal: string;
  instructions: string[];
  toolsAndMaterials: string[];
  tasks: {
    stepNumber: number;
    title: string;
    prompt: string;
    answerSpaceLines: number;
  }[];
  reflectionQuestions: string[];
}

export interface RaporData {
  title: string;
  subject: string;
  phaseClass: string;
  learningObjectivesSummary: string;
  students: {
    no: number;
    studentName: string;
    rawNote: string;
    reportDescription: string;
  }[];
}

export type DocumentPayload =
  | {type: 'modul_ajar'; data: ModulAjarData}
  | {type: 'asesmen'; data: AsesmenData}
  | {type: 'lkpd'; data: LkpdData}
  | {type: 'rapor'; data: RaporData};

export interface GeneratedDocument {
  id: string;
  type: DocType;
  title: string;
  subject: string;
  phaseClass: string;
  createdAt: string;
  profileSnapshot: TeacherProfile;
  data: ModulAjarData | AsesmenData | LkpdData | RaporData;
}
