export type JobStatus = "processing" | "done" | "error";

export type Mcq = {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
};

export type ShortQ = {
  id: string;
  prompt: string;
  expectedKeywords?: string[];
};

export type JobResult = {
  jobId: string;
  status: JobStatus;
  questions?: {
    mcq: Mcq[];
    short: ShortQ[];
  };
  meta?: {
    sourceFile?: string;
    pages?: number;
  };
  error?: string;
};

export type UploadStatus = "idle" | "picking" | "uploading" | "processing" | "ready" | "error";

export type SelectedFile = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};
