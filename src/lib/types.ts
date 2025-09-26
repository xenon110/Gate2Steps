export type Progress = {
  pyq: number;
  dpp: number;
  excelTest: number;
  pwTest: number;
  sRevision: number;
  nRevision: number;
};

export type Topic = {
  id: string;
  name: string;
};

export type Subject = {
  id: string;
  name: string;
  topics: Topic[];
};

export type Syllabus = Subject[];

export type ProgressState = {
  [subjectId: string]: Partial<Progress>;
};
