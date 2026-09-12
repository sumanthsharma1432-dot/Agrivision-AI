import { useState, useRef } from 'react';
import { Camera, Image as ImageIcon, X, ScanLine, Leaf, MapPin, Plus, ChevronRight, RotateCw, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { detectionService, DetectionError } from '@/services/detectionService';
import { createScan, updateFieldLastScan } from '@/services/scanService';
import type { DetectionResult } from '@/types';

export function ScanScreen() {
  const {
    navigate,
    pendingScanImage,
    setPendingScanImage,
    pendingScanCrop,
    setPendingScanCrop,
    pendingScanField,
    pendingScanFieldId,
    setPendingScanFieldId,
    fields,
    fieldsLoading,
    setCurrentDetection,
    refreshScans,
    refreshFields,
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPendingScanImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRetake = () => {
    setPendingScanImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    cameraInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    setPendingScanImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const canAnalyze = pendingScanImage && pendingScanCrop && pendingScanField && !analyzing;

  const handleSelectField = (fieldId: string, fieldName: string, fieldCrop: string) => {
    setPendingScanFieldId(fieldId);
    setPendingScanCrop(fieldCrop);
  };

  const handleAnalyze = async () => {
    if (!canAnalyze) return;
    setError('');
    setAnalyzing(true);

    try {
      const detection = await detectionService.detectCropDisease(pendingScanImage!);

      const severity: 'low' | 'moderate' | 'high' =
        detection.disease.includes('Healthy') ? 'low' :
        detection.confidence >= 85 ? 'high' :
        detection.confidence >= 70 ? 'moderate' : 'low';

      let scanId = '';
      try {
        const scan = await createScan({
          fieldId: pendingScanFieldId,
          crop: pendingScanCrop,
          disease: detection.disease,
          confidence: detection.confidence,
          symptoms: detection.symptoms,
          severity,
          imageUrl: null,
        });
        scanId = scan.id;

        if (pendingScanFieldId) {
          await updateFieldLastScan(pendingScanFieldId, severity);
        }

        await refreshScans();
        await refreshFields();
      } catch {
        // If DB save fails, still show results with a generated ID
        scanId = `scan-${Date.now()}`;
      }

      const result: DetectionResult = {
        scanId,
        crop: pendingScanCrop,
        disease: detection.disease,
        confidence: detection.confidence,
        symptoms: detection.symptoms,
        fieldName: pendingScanField,
        fieldId: pendingScanFieldId,
        imageUrl: pendingScanImage,
        createdAt: new Date().toISOString(),
        isMock: true,
      };

      setCurrentDetection(result);
      navigate('result');
    } catch (err) {
      setError(
        err instanceof DetectionError
          ? err.message
          : 'Analysis failed. Please check your connection and try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  if (analyzing) {
    return (
      <div className="screen-container flex flex-col items-center justify-center px-6">
        <div className="relative mb-8">
          {pendingScanImage && (
            <div className="w-40 h-40 rounded-3xl overflow-hidden border-4 border-primary-200">
              <img src={pendingScanImage} alt="Analyzing" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
          </div>
        </div>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">Analyzing your crop...</h2>
        <p className="text-sm text-neutral-500 text-center max-w-xs">
          Our AI is examining the image for signs of disease. This usually takes a few seconds.
        </p>
        <div className="flex gap-1.5 mt-6">
          <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" style={{ animationDelay: '200ms' }} />
          <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" style={{ animationDelay: '400ms' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Scan Your Crop" />

      <div className="px-5 space-y-5">
        {/* Image preview / upload area */}
        <div>
          {pendingScanImage ? (
            <div className="relative rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
              <img src={pendingScanImage} alt="Crop preview" className="w-full h-64 object-cover" />
              <div className="absolute top-3 right-3 flex gap-2">
                <button
                  onClick={handleRetake}
                  className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform"
                  aria-label="Retake photo"
                >
                  <RotateCw className="w-4.5 h-4.5 text-white" />
                </button>
                <button
                  onClick={handleRemoveImage}
                  className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-transform"
                  aria-label="Remove image"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
              <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm">
                <p className="text-xs font-medium text-white">Image ready</p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-8 flex flex-col items-center justify-center min-h-[200px]">
              <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center mb-3">
                <Leaf className="w-8 h-8 text-primary-400" />
              </div>
              <p className="text-sm text-neutral-500 text-center">
                Take a photo or upload an image of your crop
              </p>
            </div>
          )}
        </div>

        {/* Camera & Gallery buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-primary-600 text-white active:scale-[0.97] transition-transform"
          >
            <Camera className="w-6 h-6" />
            <span className="text-sm font-semibold">Take Photo</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-neutral-200 text-neutral-700 active:scale-[0.97] transition-transform"
          >
            <ImageIcon className="w-6 h-6" />
            <span className="text-sm font-semibold">Upload from Gallery</span>
          </button>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageSelect}
          className="hidden"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />

        {/* Field selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="label mb-0">Select Field</label>
            <button
              onClick={() => navigate('fieldAdd')}
              className="text-xs font-semibold text-primary-600 flex items-center gap-0.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Field
            </button>
          </div>

          {fieldsLoading && fields.length === 0 ? (
            <div className="flex items-center justify-center p-6 rounded-xl bg-white border border-neutral-200">
              <p className="text-sm text-neutral-400">Loading fields...</p>
            </div>
          ) : fields.length === 0 ? (
            <button
              onClick={() => navigate('fieldAdd')}
              className="w-full flex items-center gap-3 p-4 rounded-xl bg-primary-50 border border-primary-200 active:scale-[0.98] transition-transform text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5 text-primary-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-primary-700">No fields yet</p>
                <p className="text-xs text-primary-500">Add a field before scanning</p>
              </div>
              <ChevronRight className="w-5 h-5 text-primary-400" />
            </button>
          ) : (
            <div className="space-y-2">
              {fields.map((field) => {
                const isSelected = pendingScanFieldId === field.id;
                const lastScan = field.lastScanDate
                  ? new Date(field.lastScanDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                  : 'No scans yet';
                return (
                  <button
                    key={field.id}
                    onClick={() => handleSelectField(field.id, field.name, field.crop)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl text-left transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'bg-primary-50 border-2 border-primary-500'
                        : 'bg-white border border-neutral-200'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-primary-100' : 'bg-neutral-100'
                      }`}
                    >
                      <MapPin
                        className={`w-5 h-5 ${
                          isSelected ? 'text-primary-600' : 'text-neutral-400'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${
                        isSelected ? 'text-primary-700' : 'text-neutral-700'
                      }`}>
                        {field.name}
                      </p>
                      <p className="text-xs text-neutral-400">{field.crop} · {field.locationName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-neutral-400">{lastScan}</span>
                        {field.riskStatus !== 'unknown' && (
                          <SeverityBadge severity={field.riskStatus} />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-start gap-2 text-sm text-danger-600 bg-danger-50 px-4 py-3 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Analyze button */}
        <button
          onClick={handleAnalyze}
          disabled={!canAnalyze}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <ScanLine className="w-5 h-5" />
          Analyze Crop
        </button>

        {!canAnalyze && !error && (
          <p className="text-center text-xs text-neutral-400">
            {!pendingScanImage && 'Add an image, '}
            {!pendingScanField && 'select a field, '}
            {!pendingScanCrop && 'and select a crop to continue'}
          </p>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
