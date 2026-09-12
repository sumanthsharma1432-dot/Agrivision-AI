import { Plus, Leaf, MapPin, Loader2, ChevronRight, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import type { FieldRecord } from '@/types';

function FieldCard({ field, onClick }: { field: FieldRecord; onClick: () => void }) {
  const lastScan = field.lastScanDate
    ? new Date(field.lastScanDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'No scans yet';

  return (
    <button
      onClick={onClick}
      className="card w-full flex items-center gap-3 active:scale-[0.98] transition-transform text-left"
    >
      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center shrink-0">
        <Leaf className="w-6 h-6 text-primary-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-neutral-900 text-sm">{field.name}</p>
        <p className="text-xs text-neutral-500 truncate">{field.crop}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-neutral-400 flex items-center gap-0.5">
            <MapPin className="w-3 h-3" />
            {field.locationName}
          </span>
          <span className="text-xs text-neutral-300">·</span>
          <span className="text-xs text-neutral-400">{lastScan}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        {field.riskStatus !== 'unknown' ? (
          <SeverityBadge severity={field.riskStatus} />
        ) : (
          <span className="text-xs text-neutral-400 font-medium">No risk data</span>
        )}
        <ChevronRight className="w-5 h-5 text-neutral-300" />
      </div>
    </button>
  );
}

export function FieldsScreen() {
  const { fields, fieldsLoading, navigate, setSelectedFieldId, refreshFields } = useApp();

  const handleFieldClick = (id: string) => {
    setSelectedFieldId(id);
    navigate('fieldDetails');
  };

  return (
    <div className="screen-container pb-24">
      <ScreenHeader
        title="My Fields"
        showBack={false}
        rightAction={
          <button
            onClick={() => navigate('fieldAdd')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-600 active:scale-95 transition-transform"
            aria-label="Add field"
          >
            <Plus className="w-5 h-5 text-white" />
          </button>
        }
      />

      <div className="px-5 space-y-3">
        {fieldsLoading && fields.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
            <p className="text-sm text-neutral-400 mt-3">Loading fields...</p>
          </div>
        ) : fields.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-primary-50 flex items-center justify-center mb-4">
              <Leaf className="w-10 h-10 text-primary-300" />
            </div>
            <h2 className="text-lg font-bold text-neutral-900 mb-1">No Fields Yet</h2>
            <p className="text-sm text-neutral-500 mb-6 max-w-xs">
              Add your first field to start tracking crop health and scanning for diseases.
            </p>
            <button
              onClick={() => navigate('fieldAdd')}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Your First Field
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm text-neutral-500">
                {fields.length} {fields.length === 1 ? 'field' : 'fields'}
              </p>
              <button
                onClick={refreshFields}
                className="text-xs font-semibold text-primary-600"
              >
                Refresh
              </button>
            </div>
            {fields.map((field) => (
              <FieldCard
                key={field.id}
                field={field}
                onClick={() => handleFieldClick(field.id)}
              />
            ))}
            <button
              onClick={() => navigate('fieldAdd')}
              className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-neutral-300 text-neutral-500 font-medium active:scale-[0.98] transition-transform"
            >
              <Plus className="w-5 h-5" />
              Add Another Field
            </button>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
