import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  Recycle,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { apiRequest } from '../api/client';

/**
 * Samples pixels from a downscaled canvas to compute real color & texture metrics
 * for food detection and freshness estimation.
 */
function analyzeCanvasVisuals(sourceCanvas) {
  const w = 96;
  const h = 72;
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const ctx = tmp.getContext('2d');
  ctx.drawImage(sourceCanvas, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const total = w * h;
  let sumSat = 0;
  let sumVal = 0;
  let freshGreen = 0;
  let warmFood = 0;
  let skinTone = 0;
  let darkSpoil = 0;
  let dullGray = 0;
  let nonFoodCool = 0;
  let textureDiffSum = 0;

  const luma = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    const s = max === 0 ? 0 : delta / max;
    const v = max;
    luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;

    sumSat += s;
    sumVal += v;

    let hue = 0;
    if (delta > 0.001) {
      if (max === r) hue = ((g - b) / delta) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }

    // Human skin tone range (narrow hue 6-36, moderate saturation)
    if (hue >= 6 && hue <= 36 && s >= 0.16 && s <= 0.58 && v >= 0.28 && v <= 0.92) skinTone++;
    // Fresh leafy / produce green
    if (hue >= 70 && hue <= 165 && s > 0.2 && v > 0.2) freshGreen++;
    // Warm cooked / bread / fruit / curry / golden tones
    else if ((hue <= 65 || hue >= 335) && s > 0.18 && v > 0.22) warmFood++;
    // Dark bruised / blackened spots
    else if (v < 0.16) darkSpoil++;
    // Flat gray / moldy / washed-out
    else if (s < 0.12 && v >= 0.16 && v < 0.72) dullGray++;
    // Strong blue/cyan/purple (rare in natural food)
    else if (hue >= 185 && hue <= 290 && s > 0.22) nonFoodCool++;
  }

  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const idx = y * w + x;
      const dx = Math.abs(luma[idx] - luma[idx + 1]);
      const dy = Math.abs(luma[idx] - luma[idx + w]);
      textureDiffSum += dx + dy;
    }
  }

  const avgSat = Number((sumSat / total).toFixed(3));
  const avgBrightness = Number((sumVal / total).toFixed(3));
  const textureScore = Number(Math.min(1, (textureDiffSum / total) * 4.5).toFixed(3));

  return {
    avgSat,
    avgBrightness,
    textureScore,
    freshGreenRatio: Number((freshGreen / total).toFixed(3)),
    warmFoodRatio: Number((warmFood / total).toFixed(3)),
    skinToneRatio: Number((skinTone / total).toFixed(3)),
    darkSpoilRatio: Number((darkSpoil / total).toFixed(3)),
    dullGrayRatio: Number((dullGray / total).toFixed(3)),
    nonFoodCoolRatio: Number((nonFoodCool / total).toFixed(3)),
  };
}

export default function FoodCameraScanner({ onApplyScan }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [capturedFile, setCapturedFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setScanResult(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in this browser. Please upload a food photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError('Could not access camera. Please allow camera permission or upload a photo.');
    }
  };

  const runAiScan = async (dataUrl, fileObj, fileName = '', visualMetrics = null) => {
    setScanning(true);
    setCameraError('');
    try {
      const result = await apiRequest('/api/ai/scan-food', {
        method: 'POST',
        body: JSON.stringify({ imageBase64: dataUrl, fileName, visualMetrics }),
      });
      setScanResult(result);
      setCapturedFile(fileObj);
    } catch (err) {
      setCameraError(err.message || 'Could not scan food image. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  const captureFrame = async () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const visualMetrics = analyzeCanvasVisuals(canvas);
    if (typeof window.FaceDetector === 'function') {
      try {
        const detector = new window.FaceDetector({ fastMode: true });
        const faces = await detector.detect(canvas);
        if (faces && faces.length > 0) visualMetrics.faceDetected = true;
      } catch {
        // Ignore unsupported FaceDetector errors
      }
    }
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setPreviewUrl(dataUrl);
    stopCamera();

    canvas.toBlob(
      (blob) => {
        const file = blob
          ? new File([blob], `food-scan-${Date.now()}.jpg`, { type: 'image/jpeg' })
          : null;
        runAiScan(dataUrl, file, 'camera-capture.jpg', visualMetrics);
      },
      'image/jpeg',
      0.85
    );
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError('');
    setScanResult(null);
    stopCamera();

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);

      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 640;
        canvas.height = img.height || 480;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const visualMetrics = analyzeCanvasVisuals(canvas);
        if (typeof window.FaceDetector === 'function') {
          try {
            const detector = new window.FaceDetector({ fastMode: true });
            const faces = await detector.detect(canvas);
            if (faces && faces.length > 0) visualMetrics.faceDetected = true;
          } catch {
            // Ignore unsupported FaceDetector errors
          }
        }
        runAiScan(dataUrl, file, file.name, visualMetrics);
      };
      img.onerror = () => runAiScan(dataUrl, file, file.name, null);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const freshnessBadgeClass =
    scanResult?.freshnessStatus === 'Fresh'
      ? 'bg-brand-100 text-brand-800 border-brand-500/40'
      : scanResult?.freshnessStatus === 'Consume Soon'
        ? 'bg-warm-100 text-warm-800 border-warm-500/40'
        : 'bg-red-100 text-red-800 border-red-500/40';

  return (
    <div className="rounded-2xl border border-brand-500/40 bg-brand-50/15 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">AI Food, Freshness &amp; Timing Scanner</h2>
            <p className="text-xs text-stone-600">
              Detects whether the image is food, inspects color &amp; texture freshness, and estimates safe-to-eat timing.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!cameraOpen ? (
            <button type="button" onClick={startCamera} className="btn-primary text-xs px-3.5 py-2 min-h-[38px]">
              <Camera className="h-4 w-4" aria-hidden="true" /> Open Camera
            </button>
          ) : (
            <button type="button" onClick={stopCamera} className="btn-secondary text-xs px-3.5 py-2 min-h-[38px]">
              <X className="h-4 w-4" aria-hidden="true" /> Close Camera
            </button>
          )}

          <label className="btn-secondary text-xs px-3.5 py-2 min-h-[38px] cursor-pointer">
            <Upload className="h-4 w-4" aria-hidden="true" /> Upload Photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {cameraError && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
          {cameraError}
        </div>
      )}

      {cameraOpen && (
        <div className="space-y-3">
          <div className="relative aspect-video w-full max-w-md mx-auto overflow-hidden rounded-xl border border-stone-300 bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex justify-center">
            <button type="button" onClick={captureFrame} className="btn-warm">
              <Camera className="h-4 w-4" aria-hidden="true" /> Capture &amp; Check Freshness
            </button>
          </div>
        </div>
      )}

      {previewUrl && !cameraOpen && (
        <div className="grid sm:grid-cols-12 gap-4 items-start">
          <div className="sm:col-span-4">
            <img
              src={previewUrl}
              alt="Scanned food snapshot"
              className="w-full aspect-video sm:aspect-square object-cover rounded-xl border border-stone-300"
            />
          </div>

          <div className="sm:col-span-8 space-y-3">
            {scanning && (
              <div className="rounded-xl bg-stone-50 p-4 text-sm text-stone-700 animate-pulse">
                Inspecting color, surface texture, food identity, and safe-to-eat timing…
              </div>
            )}

            {scanResult && !scanning && (
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-stone-900">
                      {scanResult.isFood
                        ? (scanResult.foodName || scanResult.detectedVisualType || 'Food Detected')
                        : 'Not Recognized as Food'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${freshnessBadgeClass}`}>
                      {scanResult.freshnessStatus} {scanResult.isFood ? `(${scanResult.freshnessScore}%)` : ''}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800">
                      {scanResult.source}
                    </span>
                  </div>
                </div>

                {/* Color & Texture Inspection */}
                <div className="rounded-lg bg-stone-100 border border-stone-200 p-3 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                    <Eye className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                    Color &amp; Texture Analysis
                  </div>
                  <p className="text-stone-700">
                    <span className="font-semibold">Color:</span> {scanResult.colorAnalysis}
                  </p>
                  <p className="text-stone-700">
                    <span className="font-semibold">Texture:</span> {scanResult.textureAnalysis}
                  </p>
                </div>

                {scanResult.isFood ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-xs text-stone-700">
                      <div><span className="font-semibold">Category:</span> {scanResult.foodCategory}</div>
                      <div><span className="font-semibold">Type:</span> {scanResult.foodType}</div>
                      <div><span className="font-semibold">Storage:</span> {scanResult.storageCondition}</div>
                      <div><span className="font-semibold">Quantity:</span> Enter your exact quantity below</div>
                    </div>

                    {scanResult.freshnessStatus === 'Not Fresh / Spoiled' ? (
                      <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800 space-y-2">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <div>
                            <p className="font-semibold">Food does not appear fresh enough to donate.</p>
                            <p className="mt-0.5">{scanResult.timingNote}</p>
                          </div>
                        </div>
                        <Link to="/composting" className="btn-secondary text-xs px-3 py-1.5 min-h-[34px] inline-flex">
                          <Recycle className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" /> Send to Composting Hub
                        </Link>
                      </div>
                    ) : (
                      <>
                        <div className="rounded-lg bg-warm-50 border border-warm-500/30 p-2.5 text-xs text-warm-800 flex items-start gap-2">
                          <Clock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <div>
                            <p className="font-semibold">
                              Safe window: ~{scanResult.estimatedSafeHours} hours (until {scanResult.safeToEatUntil.replace('T', ' ')})
                            </p>
                            <p className="mt-0.5 opacity-90">{scanResult.timingNote}</p>
                          </div>
                        </div>

                        <div className="pt-1 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onApplyScan(scanResult, capturedFile)}
                            className="btn-primary text-xs px-4 py-2 min-h-[38px]"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Apply Freshness &amp; Timing to Form
                          </button>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-800 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">This image does not appear to contain food.</p>
                      <p className="mt-0.5">{scanResult.timingNote}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
