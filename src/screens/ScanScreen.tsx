import { useState, useRef } from 'react';
import { Camera, Image as ImageIcon, X, ScanLine, Leaf, RotateCw, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';
import { analyzeImage, DetectionError } from '@/services/detectionService';
import { CROP_OPTIONS } from '@/data/mockData';
import type { DetectionResult } from '@/types';

export function ScanScreen() {
  const {
    navigate,
    pendingScanImage,
    setPendingScanImage,
    pendingScanCrop,
    setPendingScanCrop,
    setCurrentDetection,
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setError('Image is too large. Please use an image under 8 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPendingScanImage(reader.result as string);
        setError('');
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

  const canAnalyze = pendingScanImage && !analyzing;

  const handleAnalyze = async () => {
    if (!canAnalyze) return;
    setError('');
    setAnalyzing(true);

    try {
      const result = await analyzeImage(pendingScanImage!, pendingScanCrop || undefined);

      if (result.status !== 'IDENTIFIED') {
        setError(result.message || 'Unable to identify this image. Please try a clearer plant photo.');
        return;
      }

      const detection: DetectionResult = {
        scanId: crypto.randomUUID(),
        crop: result.crop || 'Unknown crop',
        cropType: result.cropType || '',
        disease: result.disease || '',
        description: result.description || '',
        confidence: result.confidence || 0,
        sureness: result.sureness || 1,
        symptoms: result.symptoms || [],
        prevention: result.prevention || [],
        imageUrl: pendingScanImage!,
        createdAt: new Date().toISOString(),
      };

      setCurrentDetection(detection);

      // Save to session storage demo history
      try {
        let history: Array<{
          id: string;
          crop: string;
          cropType: string;
          disease: string;
          description: string;
          sureness: number;
          symptoms: string[];
          prevention: string[];
          date: string;
          imageUrl: string | null;
        }> = sessionStorage.getItem('agrivision_demo_history')
          ? JSON.parse(sessionStorage.getItem('agrivision_demo_history')!)
          : [];
        const newItem = {
          id: detection.scanId,
          crop: detection.crop,
          cropType: detection.cropType,
          disease: detection.disease,
          description: detection.description,
          sureness: detection.sureness,
          symptoms: detection.symptoms,
          prevention: detection.prevention,
          date: detection.createdAt,
          imageUrl: null,
        };
        history.unshift(newItem); // newest first
        history = history.slice(0, 20); // max 20 items
        sessionStorage.setItem('agrivision_demo_history', JSON.stringify(history));
      } catch {
        // storage error — do not stop the scan
      }

      navigate('result');
    } catch (err) {
      setError(
        err instanceof DetectionError
          ? err.message
          : 'Something went wrong. Please try again.'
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

        {/* Crop selection (optional) */}
        <div>
          <label className="label">Select Crop (optional)</label>
          <div className="flex flex-wrap gap-2">
            {CROP_OPTIONS.map((c) => (
              <button
                key={c.id}
                onClick={() => setPendingScanCrop(pendingScanCrop === c.name ? '' : c.name)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                  pendingScanCrop === c.name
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
            Add an image to continue
          </p>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
