import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, RefreshCw, ChevronRight, CheckCircle2, ShieldCheck, AlertCircle,
  IdCard, BookOpen, QrCode, Loader2, Smartphone, BrainCircuit, Sparkles,
  ScanFace, Eye, FileSearch, Fingerprint, ShieldAlert, XCircle,
  ArrowLeftRight, Smile,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useGetKycSession,
  useSetKycDocumentType,
  useAddKycCapture,
  useCompleteKycSession,
  useGetKycQrCode,
  useGetKycVerificationResult,
  useGetKycLivenessChallenge,
  AddCaptureBodyCaptureType,
  AddCaptureBodyLivenessChallenge,
  SetDocumentTypeBodyDocumentType,
} from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';

type DocKind = 'doc_front' | 'doc_back';
type Phase = 'ready' | 'doc_type' | 'capture_doc' | 'liveness' | 'verifying' | 'result';

const docToServer: Record<DocKind, AddCaptureBodyCaptureType> = {
  doc_front: AddCaptureBodyCaptureType.document_front,
  doc_back: AddCaptureBodyCaptureType.document_back,
};

const frameCaptureTypes: AddCaptureBodyCaptureType[] = [
  AddCaptureBodyCaptureType.face,
  AddCaptureBodyCaptureType.face_frame_1,
  AddCaptureBodyCaptureType.face_frame_2,
];

const challengeIcon: Record<string, React.ReactNode> = {
  neutral: <ScanFace className="w-6 h-6" />,
  smile: <Smile className="w-6 h-6" />,
  look_left: <ArrowLeftRight className="w-6 h-6 -scale-x-100" />,
  look_right: <ArrowLeftRight className="w-6 h-6" />,
  blink: <Eye className="w-6 h-6" />,
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export default function Kyc() {
  const { t } = useI18n();
  const [, params] = useRoute<{ token: string }>('/kyc/:token');
  const token = params?.token ?? '';
  const [, navigate] = useLocation();

  const session = useGetKycSession(token, { query: { enabled: !!token, retry: 0 } as any });
  const setDocType = useSetKycDocumentType();
  const addCapture = useAddKycCapture();
  const completeSession = useCompleteKycSession();

  const [phase, setPhase] = useState<Phase>('ready');
  const [docType, setDocTypeLocal] = useState<'id_card' | 'passport' | null>(null);
  const [docKindIdx, setDocKindIdx] = useState(0);
  const [showQR, setShowQR] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [docThumbs, setDocThumbs] = useState<Record<string, string>>({});
  const [faceFrames, setFaceFrames] = useState<string[]>([]);

  const sessionData = session.data;
  const requiredDocs: DocKind[] = docType === 'passport' ? ['doc_front'] : ['doc_front', 'doc_back'];
  const currentDoc = requiredDocs[docKindIdx];

  // Restore docType from server-side session
  useEffect(() => {
    if (!sessionData) return;
    const serverDocType = sessionData.documentType as 'id_card' | 'passport' | null | undefined;
    if (serverDocType && !docType) setDocTypeLocal(serverDocType);
    if (sessionData.status === 'submitted' || sessionData.status === 'verifying' || sessionData.status === 'approved' || sessionData.status === 'rejected') {
      setPhase((p) => (p === 'ready' ? (sessionData.status === 'verifying' ? 'verifying' : 'result') : p));
    }
  }, [sessionData, docType]);

  if (!token) return <CenteredMessage title={t('kyc.sessionNotFound')} />;
  if (session.isLoading) return <CenteredMessage title="..." spinner />;
  if (session.isError || !sessionData) return <CenteredMessage title={t('kyc.sessionExpired')} cta={{ label: t('register.title'), to: '/register' }} />;

  const chooseDocType = async (type: 'id_card' | 'passport') => {
    setError(null);
    try {
      await setDocType.mutateAsync({ token, data: { documentType: SetDocumentTypeBodyDocumentType[type] } });
      setDocTypeLocal(type);
      setDocKindIdx(0);
      setPhase('capture_doc');
    } catch {
      setError(t('kyc.docTypeError'));
    }
  };

  const uploadCapture = async (
    blob: Blob,
    captureType: AddCaptureBodyCaptureType,
    livenessChallenge?: AddCaptureBodyLivenessChallenge,
    frameIndex?: number,
  ): Promise<void> => {
    const fileName = `kyc-${captureType}-${Date.now()}.jpg`;
    const uploadUrlRes = await fetch(`${BASE}/api/storage/uploads/request-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-KYC-Token': token },
      body: JSON.stringify({ name: fileName, size: blob.size, contentType: 'image/jpeg' }),
    });
    if (!uploadUrlRes.ok) throw new Error('upload-url failed');
    const { uploadURL, objectPath } = await uploadUrlRes.json();
    const putRes = await fetch(uploadURL, { method: 'PUT', body: blob, headers: { 'Content-Type': 'image/jpeg' } });
    if (!putRes.ok) throw new Error('upload failed');
    await addCapture.mutateAsync({
      token,
      data: {
        captureType,
        objectPath,
        contentType: 'image/jpeg',
        ...(livenessChallenge ? { livenessChallenge } : {}),
        ...(typeof frameIndex === 'number' ? { frameIndex } : {}),
      },
    });
  };

  const onDocCaptured = async (blob: Blob, dataUrl: string) => {
    if (!currentDoc) return;
    setError(null);
    setUploading(true);
    try {
      await uploadCapture(blob, docToServer[currentDoc]);
      setDocThumbs((prev) => ({ ...prev, [currentDoc]: dataUrl }));
      if (docKindIdx + 1 < requiredDocs.length) {
        setDocKindIdx((i) => i + 1);
      } else {
        setPhase('liveness');
      }
    } catch {
      setError(t('kyc.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  const onLivenessCompleted = async (
    frames: { blob: Blob; dataUrl: string; challenge: AddCaptureBodyLivenessChallenge }[],
  ) => {
    setError(null);
    setUploading(true);
    try {
      // Upload all 3 face frames in sequence (the first one becomes "face" for backwards compat).
      for (let i = 0; i < frames.length; i++) {
        await uploadCapture(frames[i].blob, frameCaptureTypes[i] ?? AddCaptureBodyCaptureType.face_frame_2, frames[i].challenge, i);
      }
      setFaceFrames(frames.map((f) => f.dataUrl));
      // Submit and start AI verification on the server
      await completeSession.mutateAsync({ token });
      setPhase('verifying');
    } catch {
      setError(t('kyc.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground dark relative overflow-hidden">
      <div className="absolute inset-0 grid-pattern-gold opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gold/8 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative container mx-auto px-4 py-6 max-w-2xl">
        <Link href="/">
          <div className="inline-flex items-center gap-2 cursor-pointer mb-6 group">
            <div className="w-9 h-9 rounded-xl bg-gold/10 border border-gold/40 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-gold" />
            </div>
            <span className="font-display font-bold text-lg text-white">
              Neuro<span className="gradient-gold-text">Trading</span>
            </span>
          </div>
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs font-mono text-gold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('kyc.subtitle')}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{t('kyc.title')}</h1>
          <p className="text-white/60 text-sm">{t('kyc.welcome').replace('{name}', sessionData.userFirstName)}</p>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'ready' && (
            <ReadyCard onStart={() => setPhase('doc_type')} showQR={showQR} setShowQR={setShowQR} token={token} />
          )}

          {phase === 'doc_type' && (
            <DocTypeCard onChoose={chooseDocType} disabled={setDocType.isPending} />
          )}

          {phase === 'capture_doc' && currentDoc && (
            <motion.div key={`capture-${currentDoc}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <DocumentCapture
                kind={currentDoc}
                stepIndex={docKindIdx}
                totalSteps={requiredDocs.length}
                onCaptured={onDocCaptured}
                uploading={uploading}
                onShowQR={() => setShowQR(true)}
              />
              {showQR && (
                <div className="mt-4 bg-black/60 border border-gold/20 rounded-2xl p-4">
                  <QRDisplay token={token} />
                </div>
              )}
            </motion.div>
          )}

          {phase === 'liveness' && (
            <motion.div key="liveness" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <LivenessCapture token={token} uploading={uploading} onCompleted={onLivenessCompleted} />
            </motion.div>
          )}

          {phase === 'verifying' && (
            <VerifyingScreen token={token} faceThumbs={faceFrames} docThumbs={docThumbs} onResult={() => setPhase('result')} />
          )}

          {phase === 'result' && (
            <ResultScreen token={token} onHome={() => navigate('/')} />
          )}
        </AnimatePresence>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- READY ------------------------------- */

const ReadyCard: React.FC<{ onStart: () => void; showQR: boolean; setShowQR: (v: boolean) => void; token: string }> = ({ onStart, showQR, setShowQR, token }) => {
  const { t } = useI18n();
  return (
    <motion.div key="ready" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 md:p-8">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-gold/15 border-2 border-gold/40 flex items-center justify-center mb-4">
          <Camera className="w-8 h-8 text-gold" />
        </div>
        <h2 className="text-2xl font-display font-bold text-white mb-2">{t('kyc.readyTitle')}</h2>
        <p className="text-white/70 text-sm leading-relaxed max-w-md mx-auto">{t('kyc.readyDesc')}</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {(['stepFront', 'stepBack', 'stepFace'] as const).map((k, i) => (
          <div key={k} className="bg-white/[0.02] border border-white/5 rounded-lg p-3 text-center">
            <div className="w-8 h-8 mx-auto rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mb-2 text-gold text-xs font-bold font-mono">{i + 1}</div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-white/70">{t(`kyc.${k}`)}</div>
          </div>
        ))}
      </div>

      <Button onClick={onStart} className="w-full bg-gold text-black hover:bg-gold-bright font-semibold glow-gold">
        <Sparkles className="w-4 h-4 mr-2" />
        {t('register.submit')}
      </Button>

      <div className="mt-4 pt-4 border-t border-gold/10">
        <Button variant="ghost" onClick={() => setShowQR(!showQR)} className="w-full text-white/60 hover:text-gold">
          <Smartphone className="w-4 h-4 mr-2" />
          {showQR ? t('kyc.qrHide') : t('kyc.qrShow')}
        </Button>
        {showQR && <QRDisplay token={token} />}
      </div>
    </motion.div>
  );
};

const DocTypeCard: React.FC<{ onChoose: (t: 'id_card' | 'passport') => void; disabled: boolean }> = ({ onChoose, disabled }) => {
  const { t } = useI18n();
  return (
    <motion.div key="doc_type" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 md:p-8">
      <h2 className="text-xl font-display font-bold text-white mb-6 text-center">{t('kyc.docTypeTitle')}</h2>
      <div className="grid grid-cols-2 gap-4">
        <Button type="button" variant="outline" onClick={() => onChoose('id_card')} disabled={disabled}
          className="h-auto p-6 flex flex-col items-center justify-center gap-3 bg-white/[0.02] border-gold/20 hover:border-gold hover:bg-gold/5 rounded-xl">
          <IdCard className="w-12 h-12 text-gold" />
          <span className="text-white font-semibold">{t('kyc.docId')}</span>
        </Button>
        <Button type="button" variant="outline" onClick={() => onChoose('passport')} disabled={disabled}
          className="h-auto p-6 flex flex-col items-center justify-center gap-3 bg-white/[0.02] border-gold/20 hover:border-gold hover:bg-gold/5 rounded-xl">
          <BookOpen className="w-12 h-12 text-gold" />
          <span className="text-white font-semibold">{t('kyc.docPassport')}</span>
        </Button>
      </div>
    </motion.div>
  );
};

/* ------------------------------- DOCUMENT CAPTURE ------------------------------- */

const DocumentCapture: React.FC<{
  kind: DocKind;
  stepIndex: number;
  totalSteps: number;
  onCaptured: (blob: Blob, dataUrl: string) => void;
  uploading: boolean;
  onShowQR: () => void;
}> = ({ kind, stepIndex, totalSteps, onCaptured, uploading, onShowQR }) => {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [streamErr, setStreamErr] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);

  const start = useCallback(async () => {
    setStreamErr(null);
    setPreviewUrl(null);
    setPreviewBlob(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err: any) {
      setStreamErr(err?.name === 'NotAllowedError' ? t('kyc.cameraDenied') : t('kyc.cameraNotFound'));
    }
  }, [t]);

  useEffect(() => {
    start();
    return () => {
      const v = videoRef.current;
      if (v && v.srcObject) {
        (v.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
        v.srcObject = null;
      }
    };
  }, [start]);

  const capture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    canvas.toBlob((blob) => {
      if (blob) { setPreviewBlob(blob); setPreviewUrl(dataUrl); }
    }, 'image/jpeg', 0.92);
  };

  const titleKey = kind === 'doc_back' ? 'docBackTitle' : 'docFrontTitle';
  const descKey = kind === 'doc_back' ? 'docBackDesc' : 'docFrontDesc';

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-gold mb-1">{stepIndex + 1} / {totalSteps + 1}</div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-gold" />
            {t(`kyc.${titleKey}`)}
          </h2>
          <p className="text-xs text-white/60 mt-1">{t(`kyc.${descKey}`)}</p>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3] mb-4 border border-gold/30">
        {streamErr ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-4">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="text-sm text-white/80">{streamErr}</p>
            <div className="flex gap-2">
              <Button onClick={start} variant="outline" className="border-gold/40 text-gold"><RefreshCw className="w-4 h-4 mr-1" /> {t('kyc.retake')}</Button>
              <Button onClick={onShowQR} variant="outline" className="border-gold/40 text-gold"><QrCode className="w-4 h-4 mr-1" /> {t('kyc.qrShow')}</Button>
            </div>
          </div>
        ) : previewUrl ? (
          <img src={previewUrl} alt="capture" className="w-full h-full object-cover" />
        ) : (
          <>
            <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-6 border-2 border-gold/70 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]">
                <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-gold-bright" />
                <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-gold-bright" />
                <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-gold-bright" />
                <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-gold-bright" />
                {/* Scanning sweep */}
                <motion.div
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-gold to-transparent shadow-[0_0_18px_4px_rgba(255,215,0,0.6)]"
                  initial={{ top: '0%' }}
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            </div>
          </>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 text-gold animate-spin mb-3" />
            <p className="text-sm text-white">{t('kyc.uploading')}</p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {previewUrl ? (
          <>
            <Button onClick={start} variant="outline" className="flex-1 border-gold/40 text-gold hover:bg-gold/10">
              <RefreshCw className="w-4 h-4 mr-2" />{t('kyc.retake')}
            </Button>
            <Button onClick={() => previewBlob && previewUrl && onCaptured(previewBlob, previewUrl)} disabled={uploading}
              className="flex-1 bg-gold text-black hover:bg-gold-bright font-semibold">
              <ChevronRight className="w-4 h-4 mr-1" />{t('kyc.next')}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onShowQR} variant="outline" className="border-gold/40 text-gold hover:bg-gold/10">
              <QrCode className="w-4 h-4 mr-1" />
            </Button>
            <Button onClick={capture} disabled={!!streamErr}
              className="flex-1 bg-gold text-black hover:bg-gold-bright font-semibold glow-gold h-12">
              <Camera className="w-5 h-5 mr-2" />{t('kyc.capture')}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

/* ------------------------------- ACTIVE LIVENESS ------------------------------- */

type FrameResult = { blob: Blob; dataUrl: string; challenge: AddCaptureBodyLivenessChallenge };

const LivenessCapture: React.FC<{
  token: string;
  uploading: boolean;
  onCompleted: (frames: FrameResult[]) => void;
}> = ({ token, uploading, onCompleted }) => {
  const { t } = useI18n();
  const challengeQuery = useGetKycLivenessChallenge(token);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [streamErr, setStreamErr] = useState<string | null>(null);
  const [stage, setStage] = useState<'idle' | 'countdown' | 'recording' | 'capturing' | 'done'>('idle');
  const [countdown, setCountdown] = useState(3);
  const [stepIdx, setStepIdx] = useState(0);
  const framesRef = useRef<FrameResult[]>([]);
  const [framesCount, setFramesCount] = useState(0);

  const startCamera = useCallback(async () => {
    setStreamErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err: any) {
      setStreamErr(err?.name === 'NotAllowedError' ? t('kyc.cameraDenied') : t('kyc.cameraNotFound'));
    }
  }, [t]);

  useEffect(() => {
    startCamera();
    return () => {
      const v = videoRef.current;
      if (v && v.srcObject) {
        (v.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
        v.srcObject = null;
      }
    };
  }, [startCamera]);

  const captureFrame = (challenge: AddCaptureBodyLivenessChallenge): Promise<FrameResult | null> => new Promise((resolve) => {
    if (!videoRef.current) return resolve(null);
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return resolve(null);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    canvas.toBlob((blob) => {
      if (!blob) return resolve(null);
      resolve({ blob, dataUrl, challenge });
    }, 'image/jpeg', 0.9);
  });

  const challenges = challengeQuery.data?.challenges ?? [];
  const currentChallenge = challenges[stepIdx];

  const startSequence = () => {
    framesRef.current = [];
    setFramesCount(0);
    setStepIdx(0);
    setStage('countdown');
    setCountdown(3);
  };

  // Countdown ticker
  useEffect(() => {
    if (stage !== 'countdown') return;
    if (countdown <= 0) {
      setStage('recording');
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(id);
  }, [stage, countdown]);

  // After 1.5s of "recording" the requested challenge, snap a frame
  useEffect(() => {
    if (stage !== 'recording') return;
    if (!currentChallenge) return;
    let cancelled = false;
    const id = setTimeout(async () => {
      if (cancelled) return;
      setStage('capturing');
      const frame = await captureFrame(currentChallenge.key as AddCaptureBodyLivenessChallenge);
      if (frame) {
        framesRef.current.push(frame);
        setFramesCount(framesRef.current.length);
      }
      // next step
      if (stepIdx + 1 < challenges.length) {
        setStepIdx((i) => i + 1);
        setStage('countdown');
        setCountdown(2);
      } else {
        setStage('done');
        // submit
        onCompleted(framesRef.current);
      }
    }, 1700);
    return () => { cancelled = true; clearTimeout(id); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, currentChallenge?.key]);

  const reset = () => {
    framesRef.current = [];
    setFramesCount(0);
    setStepIdx(0);
    setStage('idle');
    setCountdown(3);
  };

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-gold mb-1 flex items-center gap-1">
            <Fingerprint className="w-3 h-3" /> {t('kyc.livenessTitle')}
          </div>
          <h2 className="text-xl font-display font-bold text-white">{t('kyc.faceTitle')}</h2>
          <p className="text-xs text-white/60 mt-1">{t('kyc.livenessDesc')}</p>
        </div>
        <div className="text-right text-[10px] font-mono text-white/60">
          {framesCount} / {challenges.length || 3}
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3] mb-4 border border-gold/30">
        {streamErr ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-4">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="text-sm text-white/80">{streamErr}</p>
            <Button onClick={startCamera} variant="outline" className="border-gold/40 text-gold">
              <RefreshCw className="w-4 h-4 mr-1" /> {t('kyc.retake')}
            </Button>
          </div>
        ) : (
          <>
            <video ref={videoRef} playsInline muted className="w-full h-full object-cover scale-x-[-1]" />

            {/* Face oval overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className={`w-56 h-72 border-2 rounded-[50%] transition-colors duration-300 ${
                stage === 'recording' ? 'border-gold animate-pulse shadow-[0_0_40px_8px_rgba(255,215,0,0.4)]' :
                stage === 'capturing' ? 'border-success shadow-[0_0_40px_8px_rgba(34,197,94,0.5)]' :
                'border-gold/70'
              } shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]`} />
            </div>

            {/* Top status badge */}
            {stage !== 'idle' && currentChallenge && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur border border-gold/40 rounded-full px-4 py-2 flex items-center gap-2 text-white">
                <span className="text-gold">{challengeIcon[currentChallenge.key]}</span>
                <span className="text-sm font-semibold">{t(`kyc.ch_${currentChallenge.key}`)}</span>
              </div>
            )}

            {/* Bottom indicator */}
            {stage === 'countdown' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                  key={countdown}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1.4, opacity: 1 }}
                  exit={{ scale: 2, opacity: 0 }}
                  className="text-6xl font-display font-black text-gold drop-shadow-[0_0_20px_rgba(255,215,0,0.7)]"
                >
                  {countdown > 0 ? countdown : ''}
                </motion.div>
              </div>
            )}
            {stage === 'recording' && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-destructive/80 backdrop-blur rounded-full px-3 py-1 flex items-center gap-2 text-white text-xs font-mono uppercase">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                {t('kyc.livenessRecording')}
              </div>
            )}
            {stage === 'capturing' && (
              <motion.div
                initial={{ opacity: 0.6 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-white"
              />
            )}
          </>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 text-gold animate-spin mb-3" />
            <p className="text-sm text-white">{t('kyc.uploading')}</p>
          </div>
        )}
      </div>

      {/* Frame strip */}
      {framesCount > 0 && (
        <div className="flex items-center justify-center gap-2 mb-4">
          {framesRef.current.map((f, i) => (
            <div key={i} className="w-12 h-12 rounded-lg overflow-hidden border border-success">
              <img src={f.dataUrl} alt={`frame-${i}`} className="w-full h-full object-cover scale-x-[-1]" />
            </div>
          ))}
          {Array.from({ length: Math.max(0, challenges.length - framesCount) }).map((_, i) => (
            <div key={`p-${i}`} className="w-12 h-12 rounded-lg border border-white/10 bg-white/[0.02]" />
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        {stage === 'idle' && (
          <Button onClick={startSequence} disabled={!!streamErr || challengeQuery.isLoading || !challenges.length}
            className="flex-1 bg-gold text-black hover:bg-gold-bright font-semibold glow-gold h-12">
            <ScanFace className="w-5 h-5 mr-2" />
            {t('kyc.capture')}
          </Button>
        )}
        {stage !== 'idle' && stage !== 'done' && (
          <Button onClick={reset} variant="outline" className="flex-1 border-gold/40 text-gold hover:bg-gold/10" disabled={uploading}>
            <RefreshCw className="w-4 h-4 mr-2" />
            {t('kyc.livenessRetry')}
          </Button>
        )}
      </div>
    </div>
  );
};

/* ------------------------------- VERIFYING (AI) ------------------------------- */

const VerifyingScreen: React.FC<{ token: string; faceThumbs: string[]; docThumbs: Record<string, string>; onResult: () => void }> = ({ token, faceThumbs, docThumbs, onResult }) => {
  const { t } = useI18n();
  const verification = useGetKycVerificationResult(token, {
    query: {
      refetchInterval: (q: any) => {
        const data = q?.state?.data;
        if (!data) return 2000;
        return data.status === 'pending' || data.status === 'processing' ? 2000 : false;
      },
    } as any,
  });

  const status = verification.data?.status;
  useEffect(() => {
    if (status && status !== 'pending' && status !== 'processing') {
      // Small delay so user sees "complete" state
      const id = setTimeout(onResult, 700);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [status, onResult]);

  const steps = [
    { key: 'aiStepDoc', icon: FileSearch },
    { key: 'aiStepFace', icon: ScanFace },
    { key: 'aiStepLive', icon: Fingerprint },
    { key: 'aiStepFraud', icon: ShieldAlert },
  ];

  return (
    <motion.div key="verifying" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 md:p-8">
      <div className="text-center mb-6">
        <div className="relative w-20 h-20 mx-auto mb-4">
          <motion.div className="absolute inset-0 rounded-full border-2 border-gold/30" />
          <motion.div
            className="absolute inset-0 rounded-full border-t-2 border-gold"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <BrainCircuit className="w-10 h-10 text-gold" />
          </div>
        </div>
        <h2 className="text-2xl font-display font-bold text-white mb-2">{t('kyc.aiVerifyTitle')}</h2>
        <p className="text-white/70 text-sm leading-relaxed max-w-md mx-auto">{t('kyc.aiVerifyDesc')}</p>
      </div>

      {/* Captures preview */}
      <div className="grid grid-cols-5 gap-2 mb-6">
        {Object.values(docThumbs).map((url, i) => (
          <div key={`d-${i}`} className="aspect-square rounded-lg overflow-hidden border border-gold/30 bg-black">
            <img src={url} className="w-full h-full object-cover" alt="doc" />
          </div>
        ))}
        {faceThumbs.map((url, i) => (
          <div key={`f-${i}`} className="aspect-square rounded-lg overflow-hidden border border-success/40 bg-black">
            <img src={url} className="w-full h-full object-cover scale-x-[-1]" alt="face" />
          </div>
        ))}
      </div>

      {/* Animated checklist */}
      <div className="space-y-2">
        {steps.map((s, i) => (
          <motion.div key={s.key} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.4 }}
            className="flex items-center gap-3 bg-white/[0.02] border border-white/5 rounded-lg px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center flex-shrink-0">
              <s.icon className="w-4 h-4 text-gold" />
            </div>
            <span className="text-sm text-white/80 flex-1">{t(`kyc.${s.key}`)}</span>
            <Loader2 className="w-4 h-4 text-gold animate-spin" />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

/* ------------------------------- RESULT ------------------------------- */

const ResultScreen: React.FC<{ token: string; onHome: () => void }> = ({ token, onHome }) => {
  const { t } = useI18n();
  const verification = useGetKycVerificationResult(token, {
    query: {
      refetchInterval: (q: any) => {
        const data = q?.state?.data;
        if (!data) return 3000;
        return data.status === 'pending' || data.status === 'processing' ? 3000 : false;
      },
    } as any,
  });
  const data = verification.data;
  const status = data?.status ?? 'processing';

  const isFinal = status === 'approved' || status === 'review' || status === 'rejected' || status === 'error';

  if (!isFinal) {
    // Still processing
    return (
      <motion.div key="result-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-8 text-center">
        <Loader2 className="w-12 h-12 text-gold animate-spin mx-auto mb-4" />
        <p className="text-white/70">{t('kyc.aiVerifyDesc')}</p>
      </motion.div>
    );
  }

  const { iconBg, iconCol, icon, title } = (() => {
    if (status === 'approved') return { iconBg: 'bg-success/15 border-success', iconCol: 'text-success', icon: <CheckCircle2 className="w-12 h-12" />, title: t('kyc.resultApproved') };
    if (status === 'rejected') return { iconBg: 'bg-destructive/15 border-destructive', iconCol: 'text-destructive', icon: <XCircle className="w-12 h-12" />, title: t('kyc.resultRejected') };
    if (status === 'error') return { iconBg: 'bg-gold/15 border-gold', iconCol: 'text-gold', icon: <ShieldCheck className="w-12 h-12" />, title: t('kyc.resultError') };
    return { iconBg: 'bg-gold/15 border-gold', iconCol: 'text-gold', icon: <ShieldAlert className="w-12 h-12" />, title: t('kyc.resultReview') };
  })();

  return (
    <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 md:p-8">
      <div className="text-center mb-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}
          className={`w-20 h-20 mx-auto rounded-full border-2 ${iconBg} flex items-center justify-center mb-4 ${iconCol}`}>
          {icon}
        </motion.div>
        <h2 className="text-3xl font-display font-bold text-white mb-2">{title}</h2>
        {data?.summary && <p className="text-white/70 text-sm leading-relaxed max-w-md mx-auto">{data.summary}</p>}
      </div>

      {data?.scores && (
        <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 mb-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-gold mb-3">{t('kyc.scoresTitle')}</h3>
          <div className="space-y-2">
            <ScoreBar label={t('kyc.scoreDocument')} value={data.scores.documentAuthenticity ?? null} />
            <ScoreBar label={t('kyc.scoreFaceMatch')} value={data.scores.faceMatch ?? null} />
            <ScoreBar label={t('kyc.scoreLiveness')} value={data.scores.liveness ?? null} />
            <ScoreBar label={t('kyc.scoreFraudRisk')} value={data.scores.fraudRisk ?? null} invert />
          </div>
        </div>
      )}

      {data?.extracted && (data.extracted.firstName || data.extracted.documentNumber) && (
        <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 mb-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-gold mb-3 flex items-center gap-1">
            <FileSearch className="w-3 h-3" /> {t('kyc.extractedTitle')}
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <KV label={t('kyc.extractedName')} value={[data.extracted.firstName, data.extracted.lastName].filter(Boolean).join(' ')} />
            <KV label={t('kyc.extractedDob')} value={data.extracted.dateOfBirth} />
            <KV label={t('kyc.extractedDocNo')} value={data.extracted.documentNumber} />
            <KV label={t('kyc.extractedNationality')} value={data.extracted.nationality} />
            <KV label={t('kyc.extractedExpiry')} value={data.extracted.expiryDate} />
            <KV label={t('kyc.extractedSex')} value={data.extracted.sex} />
          </div>
        </div>
      )}

      {data?.flags && data.flags.length > 0 && (
        <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 mb-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-gold mb-3">{t('kyc.flagsTitle')}</h3>
          <div className="flex flex-wrap gap-2">
            {data.flags.map((f, i) => (
              <span key={i} className="text-[10px] font-mono px-2 py-1 rounded bg-destructive/10 border border-destructive/30 text-destructive">{f}</span>
            ))}
          </div>
        </div>
      )}

      <Button onClick={onHome} className="mt-2 w-full bg-gold text-black hover:bg-gold-bright font-semibold">
        {t('kyc.backHome')}
      </Button>
    </motion.div>
  );
};

const ScoreBar: React.FC<{ label: string; value: number | null; invert?: boolean }> = ({ label, value, invert }) => {
  const v = value ?? 0;
  // For risk score, invert color: high = bad
  const goodness = invert ? 100 - v : v;
  const color = goodness >= 75 ? 'bg-success' : goodness >= 50 ? 'bg-gold' : 'bg-destructive';
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-white/70">{label}</span>
        <span className="text-white font-mono">{value !== null ? `${value}%` : '—'}</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.8 }} className={`h-full ${color}`} />
      </div>
    </div>
  );
};

const KV: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <div>
    <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-0.5">{label}</div>
    <div className="text-white font-medium truncate">{value || '—'}</div>
  </div>
);

/* ------------------------------- AUX ------------------------------- */

const QRDisplay: React.FC<{ token: string }> = ({ token }) => {
  const { t } = useI18n();
  const { data, isLoading } = useGetKycQrCode(token);
  return (
    <div className="mt-4 text-center">
      <h3 className="text-sm font-display font-bold text-white mb-1">{t('kyc.qrTitle')}</h3>
      <p className="text-xs text-white/60 mb-3">{t('kyc.qrDesc')}</p>
      {isLoading || !data ? (
        <Loader2 className="w-6 h-6 text-gold animate-spin mx-auto" />
      ) : (
        <div className="inline-block p-3 bg-white rounded-xl">
          <img src={data.qrDataUrl} alt="QR" className="w-44 h-44" />
        </div>
      )}
    </div>
  );
};

const CenteredMessage: React.FC<{ title: string; spinner?: boolean; cta?: { label: string; to: string } }> = ({ title, spinner, cta }) => {
  const [, navigate] = useLocation();
  return (
    <div className="min-h-screen bg-background dark flex items-center justify-center p-6">
      <div className="text-center">
        {spinner ? (
          <Loader2 className="w-12 h-12 text-gold animate-spin mx-auto mb-4" />
        ) : (
          <AlertCircle className="w-12 h-12 text-gold mx-auto mb-4" />
        )}
        <p className="text-white mb-4">{title}</p>
        {cta && (
          <Button onClick={() => navigate(cta.to)} className="bg-gold text-black hover:bg-gold-bright">
            {cta.label}
          </Button>
        )}
      </div>
    </div>
  );
};
