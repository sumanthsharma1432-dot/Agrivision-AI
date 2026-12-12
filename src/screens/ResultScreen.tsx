import {
  Leaf,
  Bug,
  Percent,
  AlertTriangle,
  CloudRain,
  Wind,
  ShieldCheck,
  FlaskConical,
  Sparkles,
  MessageCircle,
  ListChecks,
  CalendarDays,
  MapPin,
  Info,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';
import { SeverityBadge } from '@/components/ui/SeverityBadge';

export function ResultScreen() {
  const { currentDetection, scans, selectedScanId, navigate } = useApp();

  const selectedScan = scans.find((s) => s.id === selectedScanId);

  // Use the current detection only for the scan currently selected.
  const detection =
    currentDetection &&
    (!selectedScanId || currentDetection.scanId === selectedScanId)
      ? currentDetection
      : null;

  const crop = detection?.crop ?? selectedScan?.crop ?? '—';
  const disease = detection?.disease ?? selectedScan?.disease ?? '—';
  const confidence = detection?.confidence ?? selectedScan?.confidence ?? 0;
  const symptoms = detection?.symptoms ?? [
    'Symptom data not available for this scan',
  ];
  const fieldName = detection?.fieldName ?? null;
  const imageUrl = detection?.imageUrl ?? selectedScan?.thumbnail ?? null;
  const scanId = detection?.scanId ?? selectedScanId ?? '—';
  const isMock = detection?.isMock ?? true;

  const diseaseRisk: 'low' | 'moderate' | 'high' =
    disease.includes('Healthy') ? 'low' :
    confidence >= 85 ? 'high' :
    confidence >= 70 ? 'moderate' : 'low';

  const sections = [
    {
      icon: Bug,
      title: 'Detected Disease',
      content: disease,
      iconBg: 'bg-danger-100',
      iconColor: 'text-danger-600',
    },
    {
      icon: Percent,
      title: 'Confidence',
      content: confidence > 0 ? `${confidence}%` : 'Awaiting analysis',
      iconBg: 'bg-primary-100',
      iconColor: 'text-primary-600',
    },
    {
      icon: AlertTriangle,
      title: 'Symptoms',
      content: symptoms,
      iconBg: 'bg-warning-100',
      iconColor: 'text-warning-600',
      isList: true,
    },
    {
      icon: CloudRain,
      title: '30-Day Weather Analysis',
      content: '30-day weather analysis will be displayed here once the weather API is integrated.',
      iconBg: 'bg-primary-100',
      iconColor: 'text-primary-600',
    },
    {
      icon: Wind,
      title: '30-Day Wind Analysis',
      content: '30-day wind pattern analysis will be displayed here once the weather API is integrated.',
      iconBg: 'bg-secondary-100',
      iconColor: 'text-secondary-600',
    },
    {
      icon: ShieldCheck,
      title: 'Disease Risk',
      content: null,
      iconBg: 'bg-danger-100',
      iconColor: 'text-danger-600',
      isRisk: true,
    },
    {
      icon: FlaskConical,
      title: 'Natural Treatment',
      content: [
        'Natural treatment recommendations will appear here',
        'Neem oil application guidance',
        'Companion planting suggestions',
      ],
      iconBg: 'bg-success-100',
      iconColor: 'text-success-600',
      isList: true,
      hasButton: true,
      buttonText: 'View Treatment Details',
      buttonAction: 'treatment' as const,
    },
    {
      icon: ListChecks,
      title: 'Prevention',
      content: [
        'Prevention guidance will appear here',
        'Crop rotation recommendations',
        'Field sanitation practices',
      ],
      iconBg: 'bg-accent-100',
      iconColor: 'text-accent-600',
      isList: true,
    },
  ];

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Scan Result" />

      <div className="px-5 space-y-4">
        {/* Image + crop info */}
        <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
          {imageUrl ? (
            <img src={imageUrl} alt="Scanned crop" className="w-full h-48 object-cover" />
          ) : (
            <div className="w-full h-48 flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
              <Leaf className="w-12 h-12 text-primary-300" />
            </div>
          )}
          <div className="p-4 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="font-semibold text-neutral-900">{crop}</p>
                <p className="text-xs text-neutral-400 flex items-center gap-1">
                  <CalendarDays className="w-3 h-3" />
                  {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
            <SeverityBadge severity={diseaseRisk} />
          </div>
        </div>

        {/* Scan ID + field info */}
        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <Info className="w-3.5 h-3.5" />
          <span>Scan ID: {scanId}</span>
          {fieldName && (
            <>
              <span className="text-neutral-300">·</span>
              <span className="flex items-center gap-0.5">
                <MapPin className="w-3 h-3" />
                {fieldName}
              </span>
            </>
          )}
        </div>

        {/* Mock data banner */}
        {isMock && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-accent-50 border border-accent-200">
            <Sparkles className="w-4 h-4 text-accent-600 shrink-0" />
            <p className="text-xs text-accent-700">
              This result is from a mock detection service for development. Real AI disease detection will be available in a future update.
            </p>
          </div>
        )}

        {/* Result sections */}
        {sections.map((section, idx) => {
          const Icon = section.icon;
          return (
            <div key={idx} className="card animate-slide-up" style={{ animationDelay: `${idx * 50}ms` }}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl ${section.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${section.iconColor}`} />
                </div>
                <h3 className="font-semibold text-neutral-900">{section.title}</h3>
              </div>

              {section.isRisk ? (
                <div className="pl-1">
                  <SeverityBadge severity={diseaseRisk} />
                  <p className="text-sm text-neutral-500 mt-2">
                    Risk level will be calculated from disease severity and weather conditions.
                  </p>
                </div>
              ) : section.isList ? (
                <ul className="space-y-2 pl-1">
                  {(section.content as string[]).map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-neutral-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-300 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-neutral-600 pl-1">{section.content as string}</p>
              )}

              {section.hasButton && (
                <button
                  onClick={() => navigate(section.buttonAction!)}
                  className="mt-3 text-sm font-semibold text-primary-600 flex items-center gap-1"
                >
                  {section.buttonText}
                </button>
              )}
            </div>
          );
        })}

        {/* Ask AI button */}
        <button
          onClick={() => navigate('ai')}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold active:scale-[0.98] transition-transform shadow-card-lg"
        >
          <MessageCircle className="w-5 h-5" />
          Ask AI About This Result
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
