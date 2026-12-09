export type DocKind = 'photo' | 'signature' | 'thumb' | 'custom';
export type DocStatus = 'fixed' | 'info' | 'custom';
export type OutputFormat = 'jpeg' | 'png';
export type SettingsMode = 'default' | 'custom';
export type Step = 1 | 2 | 3 | 4 | 5;

export interface Point {
  x: number;
  y: number;
}

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DocumentPreset {
  id: string;
  kind: DocKind;
  name: string;
  /** fixed  = exact dimensions, ratio locked
   *  info   = notice only, nothing to process
   *  custom = dimensions unspecified or user-configured */
  status: DocStatus;
  width?: number;
  height?: number;
  format: OutputFormat;
  minKB: number;
  maxKB: number;
  notice?: string;
}

export interface ExamPreset {
  id: string;
  name: string;
  fullName: string;
  documents: DocumentPreset[];
}

export interface ProcessingSettings {
  mode: SettingsMode;
  width: number;
  height: number;
  format: OutputFormat;
  minKB: number;
  maxKB: number;
}

export interface ProcessResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  format: OutputFormat;
  sizeKB: number;
  quality?: number;
  warning?: string;
}
