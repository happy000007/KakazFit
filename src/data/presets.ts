import type { DocumentPreset, ExamPreset, ProcessingSettings } from '../types';

export const NOTICE_UKPSC_THUMB =
  'Thumb impression is not required for online upload.';

export const NOTICE_UKSSSC_PHOTO =
  "Passport photograph may require live camera capture. Follow the recruitment portal's live photo instructions. Uploaded photo processing does not replace live capture.";

export const NOTICE_UKSSSC_THUMB =
  'Dimensions are not specified for this document. Use Custom Settings to enter the exact size if the recruitment portal provides one.';

export const NOTICE_SSC_PHOTO =
  'Recent SSC portals at ssc.gov.in capture photographs live via webcam/mobile camera; use "Customize Image" if an offline/older form requires upload.';

export const NOTICE_SSC_SIG =
  'Sign in black/dark-blue ink on white paper filling ~80% of the box, avoid all-caps.';

export const CUSTOM_DEFAULTS = { minKB: 5, maxKB: 100 } as const;

export const CUSTOMIZE_DOC: DocumentPreset = {
  id: 'custom-image',
  kind: 'custom',
  name: 'Custom Image',
  status: 'custom',
  width: 300,
  height: 400,
  format: 'jpeg',
  minKB: 10,
  maxKB: 50,
};

export const CUSTOMIZE_EXAM: ExamPreset = {
  id: 'customize',
  name: 'Customize Image',
  fullName: 'Set custom pixel size, aspect ratio, file size and format',
  documents: [CUSTOMIZE_DOC],
};

/**
 * Fixed exam profiles.
 * Width/height below are the ONLY source of truth.
 * Ratios are always derived as exact width ÷ height — never approximated.
 */
export const EXAMS: ExamPreset[] = [
  {
    id: 'ukpsc',
    name: 'UKPSC',
    fullName: 'Uttarakhand Public Service Commission',
    documents: [
      {
        id: 'photograph',
        kind: 'photo',
        name: 'Photograph',
        status: 'fixed',
        width: 150,
        height: 200, // 150/200 = 3:4
        format: 'jpeg',
        minKB: 10,
        maxKB: 50,
      },
      {
        id: 'signature',
        kind: 'signature',
        name: 'Signature',
        status: 'fixed',
        width: 150,
        height: 100, // 150/100 = 3:2
        format: 'jpeg',
        minKB: 5,
        maxKB: 30,
      },
      {
        id: 'thumb',
        kind: 'thumb',
        name: 'Thumb Impression',
        status: 'info',
        format: 'jpeg',
        minKB: 0,
        maxKB: 0,
        notice: NOTICE_UKPSC_THUMB,
      },
    ],
  },
  {
    id: 'uksssc',
    name: 'UKSSSC',
    fullName: 'Uttarakhand Subordinate Services Selection Commission',
    documents: [
      {
        id: 'signature',
        kind: 'signature',
        name: 'Signature',
        status: 'fixed',
        width: 150,
        height: 100, // 3:2
        format: 'jpeg',
        minKB: 5,
        maxKB: 30,
      },
      {
        id: 'photograph',
        kind: 'photo',
        name: 'Photograph',
        status: 'info',
        format: 'jpeg',
        minKB: 0,
        maxKB: 0,
        notice: NOTICE_UKSSSC_PHOTO,
      },
      {
        id: 'left-thumb',
        kind: 'thumb',
        name: 'Left Thumb Impression',
        status: 'custom', // dimensions deliberately unspecified — never invented
        format: 'jpeg',
        minKB: CUSTOM_DEFAULTS.minKB,
        maxKB: CUSTOM_DEFAULTS.maxKB,
        notice: NOTICE_UKSSSC_THUMB,
      },
    ],
  },
  {
    id: 'deled',
    name: 'Uttarakhand D.El.Ed',
    fullName: 'Uttarakhand D.El.Ed admission application',
    documents: [
      {
        id: 'photograph',
        kind: 'photo',
        name: 'Photograph',
        status: 'fixed',
        width: 140,
        height: 170, // 140/170 = 14:17
        format: 'jpeg',
        minKB: 10,
        maxKB: 50,
      },
      {
        id: 'signature',
        kind: 'signature',
        name: 'Signature',
        status: 'fixed',
        width: 180,
        height: 70, // 180/70 = 18:7
        format: 'jpeg',
        minKB: 5,
        maxKB: 30,
      },
      {
        id: 'left-thumb',
        kind: 'thumb',
        name: 'Left Thumb Impression',
        status: 'fixed',
        width: 250,
        height: 150, // 250/150 = 5:3
        format: 'jpeg',
        minKB: 5,
        maxKB: 40,
      },
    ],
  },
  {
    id: 'ssc',
    name: 'SSC',
    fullName: 'Staff Selection Commission',
    documents: [
      {
        id: 'photograph',
        kind: 'photo',
        name: 'Photograph',
        status: 'info',
        format: 'jpeg',
        minKB: 0,
        maxKB: 0,
        notice: NOTICE_SSC_PHOTO,
      },
      {
        id: 'signature',
        kind: 'signature',
        name: 'Signature',
        status: 'fixed',
        width: 600,
        height: 200, // 600/200 = 3:1 (6.0×2.0 cm)
        format: 'jpeg',
        minKB: 10,
        maxKB: 20,
        notice: NOTICE_SSC_SIG,
      },
    ],
  },
];

export function getExam(id: string | null): ExamPreset | undefined {
  if (id === CUSTOMIZE_EXAM.id) return CUSTOMIZE_EXAM;
  return EXAMS.find((exam) => exam.id === id);
}

export function getDocument(
  examId: string | null,
  docId: string | null,
): DocumentPreset | undefined {
  return getExam(examId)?.documents.find((doc) => doc.id === docId);
}

/** Automatically build the processing settings for a selected document. */
export function defaultSettingsFor(doc: DocumentPreset): ProcessingSettings {
  if (doc.status === 'fixed' && doc.width && doc.height) {
    return {
      mode: 'default',
      width: doc.width,
      height: doc.height,
      format: doc.format,
      minKB: doc.minKB,
      maxKB: doc.maxKB,
    };
  }
  return {
    mode: 'custom',
    width: doc.width ?? 0, // unset unless provided (e.g. CUSTOMIZE_DOC defaults)
    height: doc.height ?? 0,
    format: doc.format,
    minKB: doc.minKB || CUSTOM_DEFAULTS.minKB,
    maxKB: doc.maxKB || CUSTOM_DEFAULTS.maxKB,
  };
}
