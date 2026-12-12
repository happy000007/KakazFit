import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import About from './components/About';
import Footer from './components/Footer';
import Header from './components/Header';
import HowItWorks from './components/HowItWorks';
import StepCrop from './components/StepCrop';
import StepDocument from './components/StepDocument';
import StepExam from './components/StepExam';
import StepResult from './components/StepResult';
import StepSettings from './components/StepSettings';
import Stepper from './components/Stepper';
import {
  CUSTOMIZE_DOC,
  CUSTOMIZE_EXAM,
  defaultSettingsFor,
  getDocument,
  getExam,
} from './data/presets';
import { loadImage, readFileAsDataURL, validateFile } from './lib/image';
import type { Area, Point, ProcessingSettings, ProcessResult, Step } from './types';

export default function App() {
  const [step, setStep] = useState<Step>(1);
  const [examId, setExamId] = useState<string | null>(null);
  const [docId, setDocId] = useState<string | null>(null);
  const [isCustomizeMode, setIsCustomizeMode] = useState(false);
  const [settings, setSettings] = useState<ProcessingSettings | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [areaPixels, setAreaPixels] = useState<Area | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const resultRef = useRef<ProcessResult | null>(null);
  const settingsRef = useRef<ProcessingSettings | null>(null);
  settingsRef.current = settings;

  const exam = useMemo(() => getExam(examId), [examId]);
  const doc = useMemo(() => getDocument(examId, docId), [examId, docId]);

  const activeExam = isCustomizeMode ? CUSTOMIZE_EXAM : exam;
  const activeDoc = isCustomizeMode ? CUSTOMIZE_DOC : doc;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const replaceResult = useCallback((next: ProcessResult | null) => {
    const prev = resultRef.current;
    if (prev && prev.url !== next?.url) {
      URL.revokeObjectURL(prev.url);
    }
    resultRef.current = next;
    setResult(next);
  }, []);

  useEffect(() => {
    return () => {
      if (resultRef.current) {
        URL.revokeObjectURL(resultRef.current.url);
        resultRef.current = null;
      }
    };
  }, []);

  const clearImageState = useCallback(() => {
    setImageSrc(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setAreaPixels(null);
    replaceResult(null);
  }, [replaceResult]);

  /** Customize Image click -> jump straight to Settings with custom defaults. */
  const selectCustomize = () => {
    setIsCustomizeMode(true);
    setExamId(null);
    setDocId(null);
    setSettings(defaultSettingsFor(CUSTOMIZE_DOC));
    clearImageState();
    setFileError(null);
    setStep(3);
  };

  /** Exam click -> automatically advance to Document. */
  const selectExam = (id: string) => {
    if (isCustomizeMode || id !== examId) {
      setIsCustomizeMode(false);
      setExamId(id);
      setDocId(null);
      setSettings(null);
      clearImageState();
      setFileError(null);
    }
    setStep(2);
  };

  /** Document click -> automatically load the fixed preset and advance to Settings. */
  const selectDocument = (id: string) => {
    if (!exam) return;
    const selected = exam.documents.find((d) => d.id === id);
    if (!selected || selected.status === 'info') return;
    if (id !== docId) {
      setDocId(id);
      setSettings(defaultSettingsFor(selected));
      clearImageState();
      setFileError(null);
    }
    setStep(3);
  };

  /** Commit settings and clear stale crop area / result when processing parameters change. */
  const commitSettings = useCallback(
    (next: ProcessingSettings) => {
      const prev = settingsRef.current;
      const changed =
        !prev ||
        prev.mode !== next.mode ||
        prev.width !== next.width ||
        prev.height !== next.height ||
        prev.format !== next.format ||
        prev.minKB !== next.minKB ||
        prev.maxKB !== next.maxKB;
      if (!changed) return;

      if (!prev || prev.width !== next.width || prev.height !== next.height) {
        setAreaPixels(null);
      }
      if (
        !prev ||
        prev.width !== next.width ||
        prev.height !== next.height ||
        prev.format !== next.format ||
        prev.minKB !== next.minKB ||
        prev.maxKB !== next.maxKB
      ) {
        replaceResult(null);
      }
      setSettings(next);
    },
    [replaceResult],
  );

  const handleFile = useCallback(
    async (file: File) => {
      setFileError(null);
      const problem = validateFile(file);
      if (problem) {
        setFileError(problem);
        return;
      }
      try {
        const src = await readFileAsDataURL(file);
        await loadImage(src); // fail early if the image cannot be decoded
        setImageSrc(src);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
        setAreaPixels(null);
        replaceResult(null);
        if (!isCustomizeMode) {
          // Exam presets are already ratio/size-locked, so jump straight to crop.
          setStep(4);
        }
        // Customize Image: stay on Settings. StepSettings auto-scrolls to the
        // ratio/pixel-size/target-KB controls and reveals a "Continue to Crop"
        // button once the image has loaded, so settings are always reviewed
        // and submitted before anything is cropped or saved.
      } catch (e) {
        setFileError(e instanceof Error ? e.message : 'Could not read that file.');
      }
    },
    [replaceResult, isCustomizeMode],
  );

  const handleProcessed = useCallback(
    (r: ProcessResult) => {
      replaceResult(r);
      setStep(5);
    },
    [replaceResult],
  );

  const startOver = () => {
    setIsCustomizeMode(false);
    setExamId(null);
    setDocId(null);
    setSettings(null);
    clearImageState();
    setFileError(null);
    setStep(1);
  };

  const goToStep = (target: Step) => {
    setFileError(null);
    setStep(target);
  };

  /** Selections are preserved when going Back — navigation is only backwards. */
  const canNavigate = (target: Step): boolean => {
    if (target === 1) return true;
    if (target === 2) return !isCustomizeMode && Boolean(examId);
    if (target === 3) return Boolean(activeExam && activeDoc && settings);
    if (target === 4) return Boolean(activeExam && activeDoc && settings && imageSrc);
    return false;
  };

  const navigate = (target: Step) => {
    if (target < step && canNavigate(target)) goToStep(target);
  };

  const settingsValid = Boolean(settings && settings.width > 0 && settings.height > 0);

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-6 sm:pt-8">
          <Stepper current={step} canNavigate={canNavigate} onNavigate={navigate} />
          <div className="mt-8">
            {step === 1 && (
              <StepExam
                selectedExamId={examId}
                isCustomizeSelected={isCustomizeMode}
                onSelect={selectExam}
                onSelectCustomize={selectCustomize}
              />
            )}

            {step === 2 && !isCustomizeMode && exam && (
              <StepDocument
                exam={exam}
                selectedDocId={docId}
                onSelect={selectDocument}
                onBack={() => goToStep(1)}
              />
            )}

            {step === 3 && activeExam && activeDoc && settings && (
              <StepSettings
                exam={activeExam}
                doc={activeDoc}
                settings={settings}
                onCommit={commitSettings}
                onFile={handleFile}
                fileError={fileError}
                hasImage={Boolean(imageSrc)}
                onUseExistingImage={() => goToStep(4)}
                onBack={() => goToStep(isCustomizeMode ? 1 : 2)}
                backLabel={isCustomizeMode ? 'Back to home' : undefined}
              />
            )}

            {step === 4 && activeExam && activeDoc && settings && settingsValid && imageSrc && (
              <StepCrop
                imageSrc={imageSrc}
                examName={activeExam.name}
                docName={activeDoc.name}
                settings={settings}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                areaPixels={areaPixels}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onAreaChange={setAreaPixels}
                onSettingsChange={commitSettings}
                onBack={() => goToStep(3)}
                onDone={handleProcessed}
              />
            )}

            {step === 5 && activeExam && activeDoc && settings && result && (
              <StepResult
                result={result}
                exam={activeExam}
                doc={activeDoc}
                settings={settings}
                onEditAgain={() => goToStep(4)}
                onStartOver={startOver}
              />
            )}
          </div>
        </div>
        <HowItWorks />
        <About />
      </main>
      <Footer />
    </div>
  );
}
