import { useState, useEffect } from 'react';
import {
  MapPin,
  Navigation,
  Loader2,
  AlertCircle,
  Check,
  Sprout,
  Locate,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { CROP_OPTIONS } from '@/data/mockData';
import { createField, updateField } from '@/services/fieldService';
import type { FieldRecord } from '@/types';

type Mode = 'add' | 'edit';

interface FieldFormScreenProps {
  mode: Mode;
}

export function FieldFormScreen({ mode }: FieldFormScreenProps) {
  const { navigate, fields, selectedFieldId, refreshFields } = useApp();

  const editingField: FieldRecord | undefined = mode === 'edit'
    ? fields.find((f) => f.id === selectedFieldId)
    : undefined;

  const [name, setName] = useState(editingField?.name ?? '');
  const [crop, setCrop] = useState(editingField?.crop ?? '');
  const [latitude, setLatitude] = useState<string>(
    editingField?.latitude != null ? String(editingField.latitude) : ''
  );
  const [longitude, setLongitude] = useState<string>(
    editingField?.longitude != null ? String(editingField.longitude) : ''
  );
  const [locationName, setLocationName] = useState(editingField?.locationName ?? '');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [gpsPermissionDenied, setGpsPermissionDenied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [showGpsExplanation, setShowGpsExplanation] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && !editingField) {
      navigate('fields');
    }
  }, [mode, editingField, navigate]);

  const requestGps = () => {
    setShowGpsExplanation(false);
    setGpsError('');
    setGpsLoading(true);

    if (!navigator.geolocation) {
      setGpsError('GPS is not supported on this device. Please enter coordinates manually.');
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setGpsLoading(false);
        setGpsPermissionDenied(false);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsPermissionDenied(true);
          setGpsError('Location permission denied. You can enter coordinates manually below.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsError('Location unavailable. Please try again or enter coordinates manually.');
        } else if (err.code === err.TIMEOUT) {
          setGpsError('Location request timed out. Please try again or enter coordinates manually.');
        } else {
          setGpsError('Could not get your location. Please enter coordinates manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleUseGps = () => {
    setShowGpsExplanation(true);
  };

  const handleSave = async () => {
    setFormError('');

    if (name.trim().length < 2) {
      setFormError('Please enter a field name (at least 2 characters).');
      return;
    }
    if (!crop) {
      setFormError('Please select a crop.');
      return;
    }
    if (!locationName.trim()) {
      setFormError('Please enter a location name.');
      return;
    }

    const lat = latitude.trim() ? parseFloat(latitude) : null;
    const lng = longitude.trim() ? parseFloat(longitude) : null;

    if (latitude.trim() && (lat === null || isNaN(lat) || lat < -90 || lat > 90)) {
      setFormError('Please enter a valid latitude (-90 to 90).');
      return;
    }
    if (longitude.trim() && (lng === null || isNaN(lng) || lng < -180 || lng > 180)) {
      setFormError('Please enter a valid longitude (-180 to 180).');
      return;
    }

    setSaving(true);
    try {
      const input = {
        name: name.trim(),
        crop,
        latitude: lat,
        longitude: lng,
        locationName: locationName.trim(),
      };

      if (mode === 'edit' && editingField) {
        await updateField(editingField.id, input);
      } else {
        await createField(input);
      }
      await refreshFields();
      navigate('fields');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save field. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const canSave = name.trim().length >= 2 && crop && locationName.trim() && !saving;

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title={mode === 'edit' ? 'Edit Field' : 'Add New Field'} />

      <div className="px-5 space-y-5">
        {/* Field name */}
        <div>
          <label className="label">Field Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. North Plot, Tomato Field"
            className="input-field"
            maxLength={50}
          />
        </div>

        {/* Crop selection */}
        <div>
          <label className="label">Crop</label>
          <div className="flex flex-wrap gap-2">
            {CROP_OPTIONS.map((c) => (
              <button
                key={c.id}
                onClick={() => setCrop(c.name)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                  crop === c.name
                    ? 'bg-primary-600 text-white border-2 border-primary-600'
                    : 'bg-white text-neutral-700 border border-neutral-200'
                }`}
              >
                <span>{c.emoji}</span>
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* GPS section */}
        <div>
          <label className="label">Location Coordinates</label>

          {!showGpsExplanation && !gpsLoading && latitude === '' && (
            <button
              onClick={handleUseGps}
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-primary-50 border border-primary-200 active:scale-[0.98] transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center shrink-0">
                <Locate className="w-5 h-5 text-primary-600" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-primary-700">Use GPS Location</p>
                <p className="text-xs text-primary-500">
                  We need your location to capture field coordinates
                </p>
              </div>
            </button>
          )}

          {showGpsExplanation && !gpsLoading && (
            <div className="card bg-primary-50 border-primary-200">
              <div className="flex items-start gap-3 mb-3">
                <Navigation className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-primary-700 mb-1">
                    Allow Location Access?
                  </p>
                  <p className="text-xs text-primary-600 leading-relaxed">
                    We use your GPS to capture your field's latitude and longitude. This helps
                    with weather-based risk analysis. Your coordinates are private and only
                    visible to you.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={requestGps}
                  className="btn-primary flex-1 text-sm"
                >
                  Allow & Capture
                </button>
                <button
                  onClick={() => setShowGpsExplanation(false)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Enter Manually
                </button>
              </div>
            </div>
          )}

          {gpsLoading && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary-50 border border-primary-200">
              <Loader2 className="w-5 h-5 text-primary-600 animate-spin shrink-0" />
              <p className="text-sm text-primary-700">Capturing your location...</p>
            </div>
          )}

          {gpsError && !gpsLoading && (
            <div className="flex items-start gap-2 text-sm text-warning-700 bg-warning-50 px-4 py-3 rounded-xl mb-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{gpsError}</span>
            </div>
          )}

          {gpsPermissionDenied && !gpsLoading && (
            <div className="flex items-center gap-2 text-xs text-neutral-400 px-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>You can enter coordinates manually below.</span>
            </div>
          )}

          {/* Manual coordinate entry */}
          {(latitude !== '' || longitude !== '' || gpsPermissionDenied || !showGpsExplanation) && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="label text-xs">Latitude</label>
                <input
                  type="text"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="e.g. 10.0231"
                  className="input-field text-sm"
                  inputMode="decimal"
                />
              </div>
              <div>
                <label className="label text-xs">Longitude</label>
                <input
                  type="text"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="e.g. 76.3119"
                  className="input-field text-sm"
                  inputMode="decimal"
                />
              </div>
            </div>
          )}

          {latitude && longitude && !gpsLoading && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-success-600">
              <Check className="w-3.5 h-3.5" />
              <span>Coordinates captured: {latitude}, {longitude}</span>
            </div>
          )}
        </div>

        {/* Location name */}
        <div>
          <label className="label">Location Name</label>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. Pune, Maharashtra"
              className="input-field pl-12"
              maxLength={100}
            />
          </div>
          <p className="text-xs text-neutral-400 mt-1.5">
            A readable label for this location (village, district, etc.)
          </p>
        </div>

        {/* Form error */}
        {formError && (
          <div className="flex items-start gap-2 text-sm text-danger-600 bg-danger-50 px-4 py-3 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={!canSave}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {mode === 'edit' ? 'Updating...' : 'Saving...'}
            </>
          ) : (
            <>
              <Sprout className="w-5 h-5" />
              {mode === 'edit' ? 'Update Field' : 'Save Field'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
