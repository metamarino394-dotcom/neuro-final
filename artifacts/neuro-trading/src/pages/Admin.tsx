import React, { useState } from 'react';
import { Link } from 'wouter';
import {
  ShieldCheck, BrainCircuit, Loader2, AlertCircle, LogOut, ArrowLeft, CheckCircle2, XCircle,
  Clock, User, Mail, Phone, MapPin, Calendar, Euro, FileText, Eye, IdCard, Camera, ChevronLeft,
  Sparkles, Activity, ScanFace, History, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useAdminLogin,
  useGetAdminMe,
  useAdminLogout,
  useGetAdminUsers,
  useGetAdminUserDetail,
  useApproveAdminUser,
  useRejectAdminUser,
  useRerunAdminUserVerification,
} from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { useQueryClient } from '@tanstack/react-query';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

export default function Admin() {
  const me = useGetAdminMe({ query: { retry: 0 } as any });

  if (me.isLoading) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-gold animate-spin" />
      </div>
    );
  }

  if (!me.data || !me.data.authenticated) {
    return <LoginScreen onLogin={() => me.refetch()} />;
  }

  return <Dashboard />;
}

const LoginScreen: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const login = useAdminLogin();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login.mutateAsync({ data: { password } });
      onLogin();
    } catch {
      setError(t('admin.wrongPassword'));
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground dark relative overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 grid-pattern-gold opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gold/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-2 cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/40 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5 text-gold" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                Neuro<span className="gradient-gold-text">Trading</span>
              </span>
            </div>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-gold transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            {t('register.backHome')}
          </Link>
        </div>

        <div className="bg-black/60 backdrop-blur-sm border border-gold/30 rounded-2xl p-8 glow-gold">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-gold/15 border-2 border-gold/40 flex items-center justify-center mb-3">
              <ShieldCheck className="w-7 h-7 text-gold" />
            </div>
            <h1 className="text-2xl font-display font-bold text-white">{t('admin.title')}</h1>
            <p className="text-xs text-white/50 mt-1 font-mono uppercase tracking-wider">Admin Access · BaFin</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('admin.passwordPlaceholder')}
              autoFocus
              className="w-full bg-white/5 border border-gold/20 focus:border-gold rounded-lg px-4 py-3 text-white placeholder:text-white/40 outline-none"
            />
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}
            <Button type="submit" disabled={login.isPending || !password} className="w-full bg-gold text-black hover:bg-gold-bright font-semibold h-11">
              {login.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {t('admin.login')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { t } = useI18n();
  const [filter, setFilter] = useState<StatusFilter>('pending');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const usersQ = useGetAdminUsers(filter === 'all' ? undefined : { status: filter }, {
    query: { refetchInterval: 15_000 } as any,
  });
  const logout = useAdminLogout();

  const counts = usersQ.data?.counts ?? { pending: 0, approved: 0, rejected: 0, total: 0 };

  if (selectedId !== null) {
    return <UserDetail userId={selectedId} onBack={() => setSelectedId(null)} />;
  }

  const handleLogout = async () => {
    await logout.mutateAsync();
    queryClient.invalidateQueries();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background text-foreground dark relative">
      <div className="absolute inset-0 grid-pattern-gold opacity-15 pointer-events-none" />

      <header className="relative border-b border-gold/20 bg-black/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold/10 border border-gold/40 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-gold" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm">Neuro<span className="gradient-gold-text">Trading</span></div>
              <div className="text-[10px] text-white/50 font-mono uppercase tracking-wider">{t('admin.title')}</div>
            </div>
          </div>
          <Button onClick={handleLogout} variant="ghost" size="sm" className="text-white/60 hover:text-gold">
            <LogOut className="w-4 h-4 mr-1.5" />
            {t('admin.logout')}
          </Button>
        </div>
      </header>

      <main className="relative container mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatCard label={t('admin.pending')} value={counts.pending} color="text-warning" filter="pending" current={filter} onClick={setFilter} />
          <StatCard label={t('admin.approved')} value={counts.approved} color="text-success" filter="approved" current={filter} onClick={setFilter} />
          <StatCard label={t('admin.rejected')} value={counts.rejected} color="text-destructive" filter="rejected" current={filter} onClick={setFilter} />
          <StatCard label={t('admin.total')} value={counts.total} color="text-gold" filter="all" current={filter} onClick={setFilter} />
        </div>

        <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl overflow-hidden">
          {usersQ.isLoading ? (
            <div className="p-12 text-center"><Loader2 className="w-8 h-8 text-gold animate-spin mx-auto" /></div>
          ) : usersQ.data && usersQ.data.users.length === 0 ? (
            <div className="p-12 text-center text-white/50">{t('admin.noUsers')}</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-gold/10 bg-black/40">
                <tr className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                  <th className="text-left p-4">{t('register.firstName')} / {t('register.lastName')}</th>
                  <th className="text-left p-4 hidden md:table-cell">{t('register.email')}</th>
                  <th className="text-left p-4 hidden lg:table-cell">{t('register.country')}</th>
                  <th className="text-left p-4">Status / KYC</th>
                  <th className="text-right p-4">{t('admin.review')}</th>
                </tr>
              </thead>
              <tbody>
                {usersQ.data?.users.map((u) => (
                  <tr key={u.id} className="border-b border-white/5 hover:bg-gold/5 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-white">{u.firstName} {u.lastName}</div>
                      <div className="text-[11px] text-white/50 font-mono">{new Date(u.createdAt).toLocaleDateString('de-DE')}</div>
                    </td>
                    <td className="p-4 hidden md:table-cell text-white/70 truncate max-w-[200px]">{u.email}</td>
                    <td className="p-4 hidden lg:table-cell text-white/70">{u.country}</td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={u.status} />
                        <div className="flex items-center gap-1 text-[10px] text-white/50">
                          {u.kycComplete ? (
                            <><CheckCircle2 className="w-3 h-3 text-success" /> {t('admin.kycComplete')}</>
                          ) : (
                            <><Clock className="w-3 h-3 text-warning" /> {t('admin.kycPending')}</>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <Button size="sm" onClick={() => setSelectedId(u.id)} variant="outline" className="border-gold/30 text-gold hover:bg-gold/10">
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        {t('admin.review')}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: number; color: string; filter: StatusFilter; current: StatusFilter; onClick: (f: StatusFilter) => void }> = ({ label, value, color, filter, current, onClick }) => (
  <button
    onClick={() => onClick(filter)}
    className={`text-left p-4 rounded-xl border transition-all ${
      current === filter
        ? 'bg-gold/10 border-gold/50 glow-gold'
        : 'bg-black/40 border-white/5 hover:border-gold/30'
    }`}
  >
    <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1">{label}</div>
    <div className={`text-3xl font-display font-bold ${color} tabular-nums`}>{value}</div>
  </button>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const { t } = useI18n();
  const styles: Record<string, string> = {
    pending: 'bg-warning/15 text-warning border-warning/40',
    approved: 'bg-success/15 text-success border-success/40',
    rejected: 'bg-destructive/15 text-destructive border-destructive/40',
  };
  const labels: Record<string, string> = {
    pending: t('admin.pending'),
    approved: t('admin.approved'),
    rejected: t('admin.rejected'),
  };
  return (
    <span className={`inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${styles[status] ?? ''}`}>
      {labels[status] ?? status}
    </span>
  );
};

const UserDetail: React.FC<{ userId: number; onBack: () => void }> = ({ userId, onBack }) => {
  const { t } = useI18n();
  const detailQ = useGetAdminUserDetail(userId);
  const approveM = useApproveAdminUser();
  const rejectM = useRejectAdminUser();
  const queryClient = useQueryClient();

  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleApprove = async () => {
    setError(null);
    try {
      await approveM.mutateAsync({ id: userId });
      queryClient.invalidateQueries();
      onBack();
    } catch {
      setError('Fehler bei Genehmigung.');
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { setError(t('admin.rejectReason')); return; }
    setError(null);
    try {
      await rejectM.mutateAsync({ id: userId, data: { reason: rejectReason.trim() } });
      queryClient.invalidateQueries();
      onBack();
    } catch {
      setError('Fehler bei Ablehnung.');
    }
  };

  if (detailQ.isLoading) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-gold animate-spin" />
      </div>
    );
  }
  if (!detailQ.data) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <p className="text-white">Nicht gefunden</p>
      </div>
    );
  }

  const { user, phone, dateOfBirth, city, address, postalCode, investmentAmount, rejectionReason, kycSession, captures, verification, verificationRuns } = detailQ.data;

  return (
    <div className="min-h-screen bg-background text-foreground dark relative">
      <div className="absolute inset-0 grid-pattern-gold opacity-15 pointer-events-none" />

      <header className="relative border-b border-gold/20 bg-black/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <Button onClick={onBack} variant="ghost" size="sm" className="text-white/60 hover:text-gold">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            {t('admin.backToList')}
          </Button>
          <div className="flex-1" />
          <StatusBadge status={user.status} />
        </div>
      </header>

      <main className="relative container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-3xl font-display font-bold text-white mb-1">{user.firstName} {user.lastName}</h1>
          <p className="text-white/60 text-sm">{user.email}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6">
            <h2 className="text-sm font-mono uppercase tracking-wider text-gold mb-4 flex items-center gap-2">
              <User className="w-4 h-4" /> {t('admin.personalData')}
            </h2>
            <div className="space-y-3 text-sm">
              <Row icon={<Mail className="w-4 h-4" />} label={t('register.email')} value={user.email} />
              <Row icon={<Phone className="w-4 h-4" />} label={t('register.phone')} value={phone} />
              <Row icon={<Calendar className="w-4 h-4" />} label={t('register.dateOfBirth')} value={dateOfBirth ?? ''} />
              <Row icon={<MapPin className="w-4 h-4" />} label={t('register.address')} value={[address, postalCode, city, user.country].filter(Boolean).join(', ')} />
              <Row icon={<Euro className="w-4 h-4" />} label={t('register.investmentAmount')} value={investmentAmount ?? ''} />
              <Row icon={<FileText className="w-4 h-4" />} label="Registriert" value={new Date(user.createdAt).toLocaleString('de-DE')} />
            </div>
          </div>

          <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6">
            <h2 className="text-sm font-mono uppercase tracking-wider text-gold mb-4 flex items-center gap-2">
              <Camera className="w-4 h-4" /> {t('admin.kycCaptures')}
            </h2>
            {kycSession?.documentType && (
              <div className="mb-3 text-xs text-white/60 font-mono uppercase tracking-wider flex items-center gap-2">
                <IdCard className="w-3.5 h-3.5 text-gold" />
                {kycSession.documentType === 'passport' ? t('kyc.docPassport') : t('kyc.docId')}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              {(['document_front', 'document_back', 'face'] as const).map((kind) => {
                const cap = captures.find((c) => c.captureType === kind);
                const labelKey = kind === 'document_front' ? 'docFront' : kind === 'document_back' ? 'docBack' : 'face';
                return (
                  <div key={kind} className="aspect-square bg-white/[0.02] border border-gold/20 rounded-lg overflow-hidden flex items-center justify-center group relative">
                    {cap ? (
                      <a href={cap.url} target="_blank" rel="noreferrer" className="block w-full h-full">
                        <img src={cap.url} alt={kind} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      </a>
                    ) : (
                      <Camera className="w-6 h-6 text-white/20" />
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-1.5 text-[9px] font-mono uppercase text-center text-white/80">
                      {t(`admin.${labelKey}`)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Liveness frames strip */}
            {(() => {
              const frames = captures.filter((c) => c.captureType.startsWith('face_frame'));
              if (frames.length === 0) return null;
              return (
                <div className="mt-4">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-2 flex items-center gap-1.5">
                    <Activity className="w-3 h-3 text-gold" />
                    {t('admin.livenessFrames')} ({frames.length})
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {frames.map((cap) => (
                      <div key={cap.captureType} className="aspect-square bg-white/[0.02] border border-gold/20 rounded-lg overflow-hidden flex items-center justify-center group relative">
                        <a href={cap.url} target="_blank" rel="noreferrer" className="block w-full h-full">
                          <img src={cap.url} alt={cap.captureType} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        </a>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-1.5 text-[9px] font-mono uppercase text-center text-gold/90">
                          {cap.livenessChallenge ?? cap.captureType}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        <VerificationCard
          userId={user.id}
          verification={verification}
          extracted={verification.extracted}
          providedFirstName={user.firstName}
          providedLastName={user.lastName}
          providedDob={dateOfBirth ?? null}
        />

        <AuditLogCard runs={verificationRuns} />

        {(user.status === 'pending' || user.status === 'review') && (
          <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6">
            {!showRejectForm ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleApprove}
                  disabled={approveM.isPending}
                  className="flex-1 bg-success text-black hover:bg-success/90 font-semibold h-12"
                >
                  {approveM.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  {t('admin.approve')}
                </Button>
                <Button
                  onClick={() => setShowRejectForm(true)}
                  variant="outline"
                  className="flex-1 border-destructive/40 text-destructive hover:bg-destructive/10 h-12"
                >
                  <XCircle className="w-5 h-5 mr-2" />
                  {t('admin.reject')}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-sm font-mono uppercase tracking-wider text-white/60">{t('admin.rejectReason')}</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                  placeholder={t('admin.rejectPlaceholder')}
                  className="w-full bg-white/5 border border-gold/20 focus:border-gold rounded-lg px-4 py-2.5 text-white placeholder:text-white/40 outline-none"
                />
                <div className="flex gap-3">
                  <Button onClick={() => { setShowRejectForm(false); setRejectReason(''); }} variant="ghost" className="flex-1 text-white/60">
                    {t('admin.cancel')}
                  </Button>
                  <Button
                    onClick={handleReject}
                    disabled={rejectM.isPending || !rejectReason.trim()}
                    className="flex-1 bg-destructive text-white hover:bg-destructive/90"
                  >
                    {rejectM.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {t('admin.confirm')}
                  </Button>
                </div>
              </div>
            )}
            {error && (
              <div className="mt-3 flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}

        {user.status === 'rejected' && rejectionReason && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mt-4">
            <div className="text-xs font-mono uppercase tracking-wider text-destructive mb-1">{t('admin.rejectReason')}</div>
            <div className="text-sm text-white">{rejectionReason}</div>
          </div>
        )}
      </main>
    </div>
  );
};

const Row: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
    <div className="text-gold mt-0.5">{icon}</div>
    <div className="flex-1 min-w-0">
      <div className="text-[10px] font-mono uppercase tracking-wider text-white/50">{label}</div>
      <div className="text-white text-sm break-words">{value || '—'}</div>
    </div>
  </div>
);

type Nullish<T> = T | null | undefined;

type VerificationData = {
  decision?: Nullish<string>;
  startedAt?: Nullish<string>;
  completedAt?: Nullish<string>;
  summary?: Nullish<string>;
  errorMessage?: Nullish<string>;
  flags: string[];
  scores: {
    documentAuthenticity?: Nullish<number>;
    faceMatch?: Nullish<number>;
    liveness?: Nullish<number>;
    fraudRisk?: Nullish<number>;
  };
  extracted: {
    firstName?: Nullish<string>;
    lastName?: Nullish<string>;
    dateOfBirth?: Nullish<string>;
    documentNumber?: Nullish<string>;
    nationality?: Nullish<string>;
    expiryDate?: Nullish<string>;
    sex?: Nullish<string>;
    mrz?: Nullish<string>;
  };
};

type VerificationRun = {
  id: number;
  model: string;
  triggeredBy: string;
  decision?: Nullish<string>;
  documentAuthenticityScore?: Nullish<number>;
  faceMatchScore?: Nullish<number>;
  livenessScore?: Nullish<number>;
  fraudRiskScore?: Nullish<number>;
  summary?: Nullish<string>;
  flags: string[];
  errorMessage?: Nullish<string>;
  durationMs?: Nullish<number>;
  createdAt: string;
};

const ScoreBar: React.FC<{ label: string; value: Nullish<number>; invert?: boolean }> = ({ label, value, invert }) => {
  // For "good" scores higher = better → green at 100. For invert (fraudRisk) higher = worse → red at 100.
  const v = value ?? 0;
  const goodness = invert ? 100 - v : v;
  const tone = goodness >= 75 ? 'success' : goodness >= 50 ? 'gold' : 'destructive';
  const colorBar = tone === 'success' ? 'bg-success' : tone === 'gold' ? 'bg-gold' : 'bg-destructive';
  const colorText = tone === 'success' ? 'text-success' : tone === 'gold' ? 'text-gold' : 'text-destructive';
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-white/70">{label}</span>
        <span className={`font-mono tabular-nums font-semibold ${value == null ? 'text-white/40' : colorText}`}>
          {value == null ? '—' : `${v}/100`}
        </span>
      </div>
      <div className="h-1.5 w-full bg-white/10 rounded overflow-hidden">
        {value != null && <div className={`${colorBar} h-full transition-all`} style={{ width: `${v}%` }} />}
      </div>
    </div>
  );
};

const DecisionPill: React.FC<{ decision: Nullish<string> }> = ({ decision }) => {
  const { t } = useI18n();
  if (!decision) return null;
  const map = {
    approved: { label: t('admin.aiDecisionApproved'), cls: 'bg-success/15 text-success border-success/40' },
    rejected: { label: t('admin.aiDecisionRejected'), cls: 'bg-destructive/15 text-destructive border-destructive/40' },
    review: { label: t('admin.aiDecisionReview'), cls: 'bg-gold/15 text-gold border-gold/40' },
  } as const;
  const m = map[decision as keyof typeof map] ?? map.review;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono uppercase tracking-wider ${m.cls}`}>
      <Sparkles className="w-3 h-3" />
      {m.label}
    </span>
  );
};

const VerificationCard: React.FC<{
  userId: number;
  verification: VerificationData;
  extracted: VerificationData['extracted'];
  providedFirstName: string;
  providedLastName: string;
  providedDob: string | null;
}> = ({ userId, verification, extracted, providedFirstName, providedLastName, providedDob }) => {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const rerun = useRerunAdminUserVerification();
  const [rerunMsg, setRerunMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const handleRerun = async () => {
    setRerunMsg(null);
    try {
      await rerun.mutateAsync({ id: userId });
      await queryClient.invalidateQueries();
      setRerunMsg({ kind: 'success', text: t('admin.rerunSuccess') });
    } catch {
      setRerunMsg({ kind: 'error', text: t('admin.rerunError') });
    }
  };

  const isCompleted = !!verification.completedAt;
  const isProcessing = !!verification.startedAt && !verification.completedAt;
  const hasError = !!verification.errorMessage;

  const norm = (s: string | null | undefined) => (s ?? '').trim().toLowerCase();
  const firstNameMismatch = isCompleted && extracted.firstName && norm(extracted.firstName) !== norm(providedFirstName);
  const lastNameMismatch = isCompleted && extracted.lastName && norm(extracted.lastName) !== norm(providedLastName);
  const dobMismatch = isCompleted && extracted.dateOfBirth && providedDob && norm(extracted.dateOfBirth) !== norm(providedDob);

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 mb-6">
      <div className="flex items-start justify-between gap-3 mb-5 flex-wrap">
        <div>
          <h2 className="text-sm font-mono uppercase tracking-wider text-gold mb-1 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> {t('admin.aiVerification')}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            {isCompleted && !hasError && <DecisionPill decision={verification.decision} />}
            {isProcessing && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gold/40 bg-gold/10 text-gold text-xs font-mono uppercase tracking-wider">
                <Loader2 className="w-3 h-3 animate-spin" />
                {t('admin.aiProcessing')}
              </span>
            )}
            {!verification.startedAt && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/20 bg-white/5 text-white/60 text-xs font-mono uppercase tracking-wider">
                <Clock className="w-3 h-3" />
                {t('admin.aiPending')}
              </span>
            )}
            {hasError && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-destructive/40 bg-destructive/10 text-destructive text-xs font-mono uppercase tracking-wider">
                <AlertCircle className="w-3 h-3" />
                {t('admin.aiError')}
              </span>
            )}
            {verification.completedAt && (
              <span className="text-[10px] text-white/40 font-mono">
                {new Date(verification.completedAt).toLocaleString('de-DE')}
              </span>
            )}
          </div>
        </div>
        <Button
          onClick={handleRerun}
          disabled={rerun.isPending}
          variant="outline"
          size="sm"
          className="border-gold/40 text-gold hover:bg-gold/10"
        >
          {rerun.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          {rerun.isPending ? t('admin.rerunInProgress') : t('admin.rerunVerification')}
        </Button>
      </div>

      {rerunMsg && (
        <div className={`mb-4 flex items-center gap-2 text-sm rounded-lg p-3 border ${
          rerunMsg.kind === 'success'
            ? 'text-success bg-success/10 border-success/30'
            : 'text-destructive bg-destructive/10 border-destructive/30'
        }`}>
          {rerunMsg.kind === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{rerunMsg.text}</span>
        </div>
      )}

      {!verification.startedAt && !rerun.isPending && (
        <p className="text-sm text-white/50 italic">{t('admin.noVerificationYet')}</p>
      )}

      {hasError && (
        <div className="mb-4 text-xs font-mono text-destructive bg-destructive/5 border border-destructive/20 rounded-lg p-3">
          {verification.errorMessage}
        </div>
      )}

      {(isCompleted || isProcessing) && (
        <>
          <div className="grid sm:grid-cols-2 gap-4 mb-5">
            <ScoreBar label={t('admin.scoreDocument')} value={verification.scores.documentAuthenticity} />
            <ScoreBar label={t('admin.scoreFace')} value={verification.scores.faceMatch} />
            <ScoreBar label={t('admin.scoreLiveness')} value={verification.scores.liveness} />
            <ScoreBar label={t('admin.scoreFraudRisk')} value={verification.scores.fraudRisk} invert />
          </div>

          {verification.summary && (
            <div className="mb-5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-1.5">{t('admin.aiSummary')}</div>
              <p className="text-sm text-white/85 leading-relaxed bg-white/[0.03] border border-white/10 rounded-lg p-3">
                {verification.summary}
              </p>
            </div>
          )}

          <div className="mb-5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-2">{t('admin.aiFlags')}</div>
            {verification.flags.length === 0 ? (
              <div className="text-xs text-success/80 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t('admin.aiNoFlags')}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {verification.flags.map((f) => (
                  <span key={f} className="text-[10px] font-mono px-2 py-1 rounded bg-destructive/10 border border-destructive/30 text-destructive">
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          {isCompleted && (
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mb-2 flex items-center gap-1.5">
                <ScanFace className="w-3 h-3 text-gold" />
                {t('admin.extractedData')}
              </div>
              <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <ExtractedRow label={t('admin.extFirstName')} value={extracted.firstName} mismatch={!!firstNameMismatch} />
                <ExtractedRow label={t('admin.extLastName')} value={extracted.lastName} mismatch={!!lastNameMismatch} />
                <ExtractedRow label={t('admin.extDob')} value={extracted.dateOfBirth} mismatch={!!dobMismatch} />
                <ExtractedRow label={t('admin.extDocNumber')} value={extracted.documentNumber} />
                <ExtractedRow label={t('admin.extNationality')} value={extracted.nationality} />
                <ExtractedRow label={t('admin.extExpiry')} value={extracted.expiryDate} />
                <ExtractedRow label={t('admin.extSex')} value={extracted.sex} />
                {extracted.mrz && <ExtractedRow label={t('admin.extMrz')} value={extracted.mrz} mono />}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const ExtractedRow: React.FC<{ label: string; value: Nullish<string>; mismatch?: boolean; mono?: boolean }> = ({ label, value, mismatch, mono }) => {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-0.5">
      <div className="text-[10px] font-mono uppercase tracking-wider text-white/50">{label}</div>
      <div className={`${mono ? 'font-mono text-xs' : ''} ${mismatch ? 'text-destructive' : 'text-white'} break-words`}>
        {value || '—'}
        {mismatch && (
          <span className="ml-2 inline-flex items-center gap-1 text-[10px] uppercase font-mono text-destructive">
            <AlertCircle className="w-3 h-3" /> {t('admin.mismatchWarning')}
          </span>
        )}
      </div>
    </div>
  );
};

const AuditLogCard: React.FC<{ runs: VerificationRun[] }> = ({ runs }) => {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 mb-6">
      <h2 className="text-sm font-mono uppercase tracking-wider text-gold mb-4 flex items-center gap-2">
        <History className="w-4 h-4" /> {t('admin.auditLog')} <span className="text-white/40">· {runs.length} {t('admin.auditEntries')}</span>
      </h2>
      {runs.length === 0 ? (
        <p className="text-sm text-white/50 italic">{t('admin.noAuditEntries')}</p>
      ) : (
        <div className="space-y-2">
          {runs.map((r) => {
            const decisionMap = {
              approved: 'bg-success/10 text-success border-success/30',
              rejected: 'bg-destructive/10 text-destructive border-destructive/30',
              review: 'bg-gold/10 text-gold border-gold/30',
            } as const;
            const decisionCls = decisionMap[(r.decision ?? 'review') as keyof typeof decisionMap] ?? decisionMap.review;
            const isOpen = expanded === r.id;
            return (
              <div key={r.id} className="bg-white/[0.02] border border-white/10 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : r.id)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.03] transition-colors text-left"
                >
                  <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${decisionCls}`}>
                    {r.decision ?? '—'}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-white/50 px-2 py-0.5 rounded bg-white/5">
                    {r.triggeredBy === 'admin_rerun' ? t('admin.triggeredByAdmin') : t('admin.triggeredBySystem')}
                  </span>
                  <span className="text-xs text-white/70 font-mono tabular-nums">
                    {new Date(r.createdAt).toLocaleString('de-DE')}
                  </span>
                  {r.durationMs != null && (
                    <span className="text-[10px] text-white/40 font-mono ml-auto">
                      {(r.durationMs / 1000).toFixed(1)}s
                    </span>
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/5 space-y-3 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <div className="text-[9px] font-mono uppercase text-white/40">{t('admin.scoreDocument')}</div>
                        <div className="text-white/90 font-mono tabular-nums">{r.documentAuthenticityScore ?? '—'}</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-mono uppercase text-white/40">{t('admin.scoreFace')}</div>
                        <div className="text-white/90 font-mono tabular-nums">{r.faceMatchScore ?? '—'}</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-mono uppercase text-white/40">{t('admin.scoreLiveness')}</div>
                        <div className="text-white/90 font-mono tabular-nums">{r.livenessScore ?? '—'}</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-mono uppercase text-white/40">{t('admin.scoreFraudRisk')}</div>
                        <div className="text-white/90 font-mono tabular-nums">{r.fraudRiskScore ?? '—'}</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-white/50 font-mono">
                      {t('admin.model')}: <span className="text-white/80">{r.model}</span>
                    </div>
                    {r.summary && <p className="text-white/80 leading-relaxed">{r.summary}</p>}
                    {r.errorMessage && (
                      <div className="text-destructive font-mono">{r.errorMessage}</div>
                    )}
                    {r.flags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {r.flags.map((f) => (
                          <span key={f} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-destructive/10 border border-destructive/20 text-destructive/80">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
