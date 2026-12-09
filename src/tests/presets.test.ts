import { describe, expect, it } from 'vitest';
import {
  CUSTOMIZE_DOC,
  CUSTOMIZE_EXAM,
  EXAMS,
  NOTICE_SSC_PHOTO,
  NOTICE_UKPSC_THUMB,
  NOTICE_UKSSSC_THUMB,
  defaultSettingsFor,
  getDocument,
  getExam,
} from '../data/presets';
import { extensionFor, rotatedBoundingBox, validateFile } from '../lib/image';
import { aspectOf, gcd, parseDimension, parseKB, ratioLabel } from '../lib/ratio';

describe('fixed exam presets', () => {
  it('EXAMS includes UKPSC, UKSSSC, Uttarakhand D.El.Ed, and SSC', () => {
    expect(EXAMS.map((e) => e.id)).toEqual(['ukpsc', 'uksssc', 'deled', 'ssc']);
  });

  it('UKPSC photograph is exactly 150×200 with ratio 3:4', () => {
    const d = getDocument('ukpsc', 'photograph')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(150);
    expect(d.height).toBe(200);
    expect(d.minKB).toBe(10);
    expect(d.maxKB).toBe(50);
    expect(ratioLabel(d.width!, d.height!)).toBe('3:4');
    expect(aspectOf(d.width!, d.height!)).toBe(150 / 200);
  });

  it('UKPSC signature is exactly 150×100 with ratio 3:2', () => {
    const d = getDocument('ukpsc', 'signature')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(150);
    expect(d.height).toBe(100);
    expect(d.minKB).toBe(5);
    expect(d.maxKB).toBe(30);
    expect(ratioLabel(d.width!, d.height!)).toBe('3:2');
  });

  it('UKPSC thumb impression shows the required notice and has no dimensions', () => {
    const d = getDocument('ukpsc', 'thumb')!;
    expect(d.status).toBe('info');
    expect(d.notice).toBe(NOTICE_UKPSC_THUMB);
    expect(d.width).toBeUndefined();
    expect(d.height).toBeUndefined();
  });

  it('UKSSSC signature is exactly 150×100 with ratio 3:2', () => {
    const d = getDocument('uksssc', 'signature')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(150);
    expect(d.height).toBe(100);
    expect(d.minKB).toBe(5);
    expect(d.maxKB).toBe(30);
    expect(ratioLabel(d.width!, d.height!)).toBe('3:2');
  });

  it('UKSSSC photograph is fixed 150×200 with ratio 3:4 and 10–50 KB range', () => {
    const d = getDocument('uksssc', 'photograph')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(150);
    expect(d.height).toBe(200);
    expect(d.format).toBe('jpeg');
    expect(d.minKB).toBe(10);
    expect(d.maxKB).toBe(50);
    expect(ratioLabel(d.width!, d.height!)).toBe('3:4');
    expect(aspectOf(d.width!, d.height!)).toBe(150 / 200);
    expect(d.notice).toBeUndefined();
  });

  it('UKSSSC left thumb keeps dimensions unspecified and configurable', () => {
    const d = getDocument('uksssc', 'left-thumb')!;
    expect(d.status).toBe('custom');
    expect(d.notice).toBe(NOTICE_UKSSSC_THUMB);
    expect(d.width).toBeUndefined();
    expect(d.height).toBeUndefined();
    const s = defaultSettingsFor(d);
    expect(s.mode).toBe('custom');
    expect(s.width).toBe(0);
    expect(s.height).toBe(0);
    expect(s.minKB).toBe(5);
    expect(s.maxKB).toBe(100);
  });

  it('D.El.Ed photograph is exactly 140×170 with ratio 14:17', () => {
    const d = getDocument('deled', 'photograph')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(140);
    expect(d.height).toBe(170);
    expect(d.minKB).toBe(10);
    expect(d.maxKB).toBe(50);
    expect(ratioLabel(d.width!, d.height!)).toBe('14:17');
  });

  it('D.El.Ed signature is exactly 180×70 with ratio 18:7', () => {
    const d = getDocument('deled', 'signature')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(180);
    expect(d.height).toBe(70);
    expect(d.minKB).toBe(5);
    expect(d.maxKB).toBe(30);
    expect(ratioLabel(d.width!, d.height!)).toBe('18:7');
    expect(aspectOf(180, 70)).toBe(180 / 70);
  });

  it('D.El.Ed left thumb is exactly 250×150 with ratio 5:3', () => {
    const d = getDocument('deled', 'left-thumb')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(250);
    expect(d.height).toBe(150);
    expect(d.minKB).toBe(5);
    expect(d.maxKB).toBe(40);
    expect(ratioLabel(d.width!, d.height!)).toBe('5:3');
  });

  it('SSC photograph shows live-capture notice and no invented dimensions', () => {
    const d = getDocument('ssc', 'photograph')!;
    expect(d.status).toBe('info');
    expect(d.notice).toBe(NOTICE_SSC_PHOTO);
    expect(d.width).toBeUndefined();
    expect(d.height).toBeUndefined();
  });

  it('SSC signature is exactly 600×200 with ratio 3:1, 10–20 KB range, and no generic notice', () => {
    const d = getDocument('ssc', 'signature')!;
    expect(d.status).toBe('fixed');
    expect(d.width).toBe(600);
    expect(d.height).toBe(200);
    expect(d.format).toBe('jpeg');
    expect(d.minKB).toBe(10);
    expect(d.maxKB).toBe(20);
    expect(d.notice).toBeUndefined();
    expect(ratioLabel(d.width!, d.height!)).toBe('3:1');
    expect(aspectOf(d.width!, d.height!)).toBe(3);
  });

  it('CUSTOMIZE_EXAM and CUSTOMIZE_DOC provide valid customizable defaults', () => {
    expect(CUSTOMIZE_EXAM.id).toBe('customize');
    expect(CUSTOMIZE_EXAM.documents).toEqual([CUSTOMIZE_DOC]);
    expect(CUSTOMIZE_DOC.id).toBe('custom-image');
    expect(CUSTOMIZE_DOC.kind).toBe('custom');
    expect(CUSTOMIZE_DOC.status).toBe('custom');
    expect(getExam('customize')).toBe(CUSTOMIZE_EXAM);
    expect(getDocument('customize', 'custom-image')).toBe(CUSTOMIZE_DOC);

    const s = defaultSettingsFor(CUSTOMIZE_DOC);
    expect(s).toEqual({
      mode: 'custom',
      width: 300,
      height: 400,
      format: 'jpeg',
      minKB: 10,
      maxKB: 50,
    });
  });

  it('every fixed document uses width ÷ height as the exact source of truth', () => {
    for (const exam of EXAMS) {
      for (const doc of exam.documents) {
        if (doc.status === 'fixed') {
          expect(doc.width).toBeTypeOf('number');
          expect(doc.height).toBeTypeOf('number');
          expect(aspectOf(doc.width!, doc.height!)).toBe(doc.width! / doc.height!);
          const defaults = defaultSettingsFor(doc);
          expect(defaults.mode).toBe('default');
          expect(defaults.width).toBe(doc.width);
          expect(defaults.height).toBe(doc.height);
        }
      }
    }
  });
});

describe('ratio & validation helpers', () => {
  it('computes gcd, ratioLabel, aspectOf and parses dimensions/KB boundaries', () => {
    expect(gcd(180, 70)).toBe(10);
    expect(gcd(600, 200)).toBe(200);
    expect(ratioLabel(600, 200)).toBe('3:1');
    expect(aspectOf(0, 100)).toBe(1);
    expect(parseDimension('150')).toBe(150);
    expect(parseDimension('4000')).toBe(4000);
    expect(parseDimension('0')).toBeNull();
    expect(parseDimension('4001')).toBeNull();
    expect(parseDimension('150.5')).toBeNull();
    expect(parseKB('5.14')).toBe(5.1);
    expect(parseKB('4000')).toBe(4000);
    expect(parseKB('0')).toBeNull();
    expect(parseKB('4001')).toBeNull();
  });

  it('rotatedBoundingBox is exact for 0/90/180/270 degree rotations', () => {
    expect(rotatedBoundingBox(150, 200, 0)).toEqual({ width: 150, height: 200 });
    expect(rotatedBoundingBox(150, 200, 90)).toEqual({ width: 200, height: 150 });
    expect(rotatedBoundingBox(150, 200, 180)).toEqual({ width: 150, height: 200 });
    expect(rotatedBoundingBox(150, 200, 270)).toEqual({ width: 200, height: 150 });
  });

  it('validateFile rejects invalid MIME, empty files, and oversized files', () => {
    expect(validateFile({ name: 'photo.jpg', type: 'image/jpeg', size: 1024 } as File)).toBeNull();
    expect(validateFile({ name: 'sig.png', type: 'image/png', size: 1024 } as File)).toBeNull();
    expect(validateFile({ name: 'fallback.jpeg', type: '', size: 1024 } as File)).toBeNull();
    expect(validateFile({ name: 'fake.jpg', type: 'image/webp', size: 1024 } as File)).not.toBeNull();
    expect(validateFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 } as File)).not.toBeNull();
    expect(
      validateFile({ name: 'huge.jpg', type: 'image/jpeg', size: 26 * 1024 * 1024 } as File),
    ).not.toBeNull();
    expect(extensionFor('jpeg')).toBe('jpg');
    expect(extensionFor('png')).toBe('png');
  });
});
