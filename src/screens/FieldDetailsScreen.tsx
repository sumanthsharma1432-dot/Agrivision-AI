import { useState } from 'react';
import {
  Leaf,
  MapPin,
  Calendar,
  ScanLine,
  Pencil,
  Trash2,
  Navigation,
  AlertTriangle,
  Loader2,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { deleteField } from '@/services/fieldService';

export function FieldDetailsScreen() {
  const { fields, selectedFieldId, navigate, refreshFields, setPendingScanField, setPendingScanFieldId, setPendingScanCrop } = useApp();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const field = fields.find((f) => f.id === selectedFieldId);

  if (!field) {
    return (
      <div className="screen-container">
        <ScreenHeader title="Field Details" />
        <div className="px-5 py-20 text-center">
          <p className="text-sm text-neutral-400">Field not found.</p>
          <button onClick={() => navigate('fields')} className="btn-primary mt-4">
            Back to Fields
          </button>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await deleteField(field.id);
      await refreshFields();
      navigate('fields');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete field.');
      setDeleting(false);
    }
  };

  const handleScanThisField = () => {
    setPendingScanField(field.name);
    setPendingScanFieldId(field.id);
    setPendingScanCrop(field.crop);
    navigate('scan');
  };

  const createdDate = new Date(field.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const lastScan = field.lastScanDate
    ? new Date(field.lastScanDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No scans yet';

  const detailItems = [
    {
      icon: Leaf,
      label: 'Crop',
      value: field.crop,
      iconBg: 'bg-primary-100',
      iconColor: 'text-primary-600',
    },
    {
      icon: MapPin,
      label: 'Location',
      value: field.locationName,
      iconBg: 'bg-secondary-100',
      iconColor: 'text-secondary-600',
    },
    {
      icon: Navigation,
      label: 'Coordinates',
      value: field.latitude != null && field.longitude != null
        ? `${field.latitude.toFixed(4)}, ${field.longitude.toFixed(4)}`
        : 'Not captured',
      iconBg: 'bg-accent-100',
      iconColor: 'text-accent-600',
    },
    {
      icon: Calendar,
      label: 'Created',
      value: createdDate,
      iconBg: 'bg-neutral-100',
      iconColor: 'text-neutral-600',
    },
    {
      icon: ScanLine,
      label: 'Last Scan',
      value: lastScan,
      iconBg: 'bg-primary-100',
      iconColor: 'text-primary-600',
    },
  ];

  return (
    <div className="screen-container pb-24">
      <ScreenHeader
        title="Field Details"
        rightAction={
          <button
            onClick={() => navigate('fieldEdit')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-neutral-200 active:scale-95 transition-transform"
            aria-label="Edit field"
          >
            <Pencil className="w-4.5 h-4.5 text-neutral-600" />
          </button>
        }
      />

      <div className="px-5 space-y-4">
        {/* Field header */}
        <div className="card bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center shrink-0">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-neutral-900">{field.name}</h2>
              <p className="text-sm text-neutral-500">{field.crop}</p>
              <div className="mt-1.5">
                {field.riskStatus !== 'unknown' ? (
                  <SeverityBadge severity={field.riskStatus} />
                ) : (
                  <span className="text-xs text-neutral-400 font-medium">No risk data yet</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Scan this field button */}
        <button
          onClick={handleScanThisField}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-primary-600 text-white font-semibold active:scale-[0.98] transition-transform shadow-card-lg"
        >
          <ScanLine className="w-5 h-5" />
          Scan This Field
        </button>

        {/* Detail items */}
        <div className="card divide-y divide-neutral-100 p-0 overflow-hidden">
          {detailItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center gap-3 p-4">
                <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${item.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-neutral-400">{item.label}</p>
                  <p className="text-sm font-medium text-neutral-700 truncate">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 text-sm text-danger-600 bg-danger-50 px-4 py-3 rounded-xl">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Delete */}
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-danger-50 border border-danger-100 text-danger-600 font-semibold active:scale-[0.98] transition-transform"
          >
            <Trash2 className="w-5 h-5" />
            Delete Field
          </button>
        ) : (
          <div className="card bg-danger-50 border-danger-200">
            <div className="flex items-start gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-danger-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-danger-700">Delete this field?</p>
                <p className="text-xs text-danger-600 mt-0.5">
                  This action cannot be undone. All field data will be permanently removed.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 bg-danger-600 text-white font-semibold rounded-xl py-3 active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Yes, Delete'
                )}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="flex-1 bg-white text-neutral-700 font-semibold rounded-xl py-3 border border-neutral-200 active:scale-95 transition-transform flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
