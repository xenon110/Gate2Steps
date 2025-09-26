export type Progress = {
  [key: string]: number;
};

export type Topic = {
  id: string;
  name: string;
};

export type Subject = {
  id: string;
  name: string;
  topics: Topic[];
  marks?: number;
};

export type Syllabus = Subject[];

export type ProgressState = {
  [plannerId: string]: {
    [subjectId: string]: Partial<Progress>;
  };
};

export type StudyComponent = {
  key: string;
  label: string;
  fullName: string;
  icon: string;
  color: string;
  priority: string;
};
