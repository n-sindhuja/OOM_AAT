import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ConfidenceRing } from '../components/ConfidenceRing';
import { LotStepper } from '../components/LotStepper';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GradeBadge } from '../components/ui/StatusPill';
import { VoiceMicButton } from '../components/VoiceMicButton';
import { useApp } from '../context/AppContext';
import { CROP_MAP, CROPS } from '../data';
import { formatINR } from '../lib/format';
import { evaluateMarketsForLot } from '../lib/netRealisation';
import type { QualityGrade } from '../types/domain';

const GRADE_PROFILES: Record<
  QualityGrade,
  { score: number; notes: string[]; label: string }
> = {
  A: {
    score: 93,
    label: 'Export / Retail Premium Grade',
    notes: [
      'Uniform size & vibrant maturity color (96% consistency)',
      'Zero visible bruising, rot, or pest spots',
      'Optimal moisture & firmness verified on sample scan',
    ],
  },
  B: {
    score: 81,
    label: 'Standard Mandi Commercial Grade',
    notes: [
      'Good marketable quality with ~8% size variation',
      'Minor surface blemishes on < 6% units',
      'Suitable for wholesale & regional processors',
    ],
  },
  C: {
    score: 68,
    label: 'Processing / Quick-Clearance Grade',
    notes: [
      'Mixed maturity levels detected on crate scan',
      'Recommended for pulp/spice extraction or local sale',
      'Dispatch within 24 hours advised',
    ],
  },
};

export const CreateLotPage: React.FC = () => {
  const { createLot, t } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cropId, setCropId] = useState('tomato');
  const [quantity, setQuantity] = useState('40');
  const [location, setLocation] = useState('Vemagal, Kolar');
  const [district, setDistrict] = useState('Kolar');
  const [stateName, setStateName] = useState('Karnataka');
  const [preferredSellDate, setPreferredSellDate] = useState('2026-12-06');
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // Step 2: Mock Photo + AI Quality Grader
  const [photoPreviewName, setPhotoPreviewName] = useState('');
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [grade, setGrade] = useState<QualityGrade>('A');
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  // Step 3: Pricing
  const crop = CROP_MAP[cropId] ?? CROPS[0];
  const numericQty = Math.max(1, Number(quantity) || 1);

  const marketPreview = useMemo(
    () =>
      evaluateMarketsForLot({
        cropId,
        quantityQuintals: numericQty,
        grade,
      })[0],
    [cropId, numericQty, grade],
  );

  const [askingPrice, setAskingPrice] = useState<string>(
    String(Math.round(crop.modalPricePerQtl * 1.08)),
  );

  const [errorMsg, setErrorMsg] = useState('');

  const handleVoiceFill = (transcript: string) => {
    setVoiceTranscript(transcript);
    const lower = transcript.toLowerCase();
    if (lower.includes('onion')) setCropId('onion');
    else if (lower.includes('turmeric')) setCropId('turmeric');
    else if (lower.includes('tomato')) setCropId('tomato');

    const numMatch = transcript.match(/\d+/);
    if (numMatch) setQuantity(numMatch[0]);

    if (lower.includes('niphad')) {
      setLocation('Niphad, Nashik');
      setDistrict('Nashik');
      setStateName('Maharashtra');
    } else if (lower.includes('tasgaon')) {
      setLocation('Tasgaon, Sangli');
      setDistrict('Sangli');
      setStateName('Maharashtra');
    } else {
      setLocation('Vemagal, Kolar');
      setDistrict('Kolar');
      setStateName('Karnataka');
    }
  };

  const triggerMockPhotoScan = (fileName: string, simulatedGrade: QualityGrade) => {
    setPhotoPreviewName(fileName);
    setAnalyzingPhoto(true);
    setTimeout(() => {
      setGrade(simulatedGrade);
      setHasAnalyzed(true);
      setAnalyzingPhoto(false);
      if (marketPreview) {
        setAskingPrice(String(marketPreview.quotedPricePerQtl));
      }
    }, 650);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    triggerMockPhotoScan(file.name, 'A');
  };

  const handleNextStep1 = () => {
    if (!quantity || Number(quantity) <= 0) {
      setErrorMsg('Please enter a valid quantity in quintals (minimum 1 qtl).');
      return;
    }
    if (!location.trim()) {
      setErrorMsg('Please enter your village / pickup location.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (!hasAnalyzed) {
      triggerMockPhotoScan('crate_sample_photo.jpg', grade);
      return;
    }
    if (marketPreview) {
      setAskingPrice(String(marketPreview.quotedPricePerQtl));
    }
    setStep(3);
  };

  const handleSubmitLot = (publishImmediately: boolean) => {
    const price = Math.max(100, Number(askingPrice) || crop.modalPricePerQtl);
    const profile = GRADE_PROFILES[grade];
    createLot({
      cropId,
      quantityQuintals: numericQty,
      grade,
      qualityScore: profile.score,
      qualityNotes: profile.notes,
      location: location.trim(),
      district: district.trim() || 'Kolar',
      state: stateName.trim() || 'Karnataka',
      preferredSellDate,
      askingPricePerQuintal: price,
      photoLabel: photoPreviewName || `${crop.name} • Grade ${grade} Sample`,
      voiceTranscript: voiceTranscript || undefined,
      publishImmediately,
    });
    navigate('/dashboard');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="marigold">STEP-BY-STEP LOT CREATOR</Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Create Produce Lot & AI Grade
          </h1>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs font-bold">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-ink ${
                step === n
                  ? 'bg-marigold text-ink shadow-brutal-sm'
                  : step > n
                  ? 'bg-leaf text-white'
                  : 'bg-card text-ink/60'
              }`}
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      {/* State Machine Preview */}
      <Card tone="muted" padding="sm">
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold uppercase">
          <span>Lot Lifecycle Preview</span>
          <span className="font-mono">Created → Listed → Negotiation → Sold</span>
        </div>
        <LotStepper status="Created" />
      </Card>

      {step === 1 && (
        <Card tone="card" padding="lg" className="space-y-5">
          <VoiceMicButton hint={t.common.voiceHint} onVoiceFill={handleVoiceFill} />

          {voiceTranscript && (
            <div className="rounded-xl border-2 border-ink bg-leaf/15 p-3 text-xs font-bold">
              Voice captured: “{voiceTranscript}”
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border-2 border-ink bg-chili p-3 text-sm font-bold text-white"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block font-display text-sm font-extrabold uppercase mb-2">
              1. Select Crop
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CROPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCropId(c.id)}
                  className={`flex items-center gap-2.5 rounded-xl border-2 border-ink p-3 text-left transition-all ${
                    cropId === c.id
                      ? 'bg-marigold shadow-brutal-sm -translate-y-0.5'
                      : 'bg-paper hover:bg-muted'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">
                    {c.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-extrabold">
                      {c.name.split(' (')[0]}
                    </div>
                    <div className="font-mono text-[11px] font-bold text-ink/75">
                      {formatINR(c.modalPricePerQtl)}/qtl
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lot-qty" className="block text-xs font-extrabold uppercase mb-1.5">
                Quantity (in Quintals • 1 qtl = 100 kg)
              </label>
              <input
                id="lot-qty"
                type="number"
                min={1}
                max={2000}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border-2.5 border-ink bg-paper px-3.5 py-2.5 font-mono text-base font-bold"
              />
            </div>

            <div>
              <label htmlFor="lot-date" className="block text-xs font-extrabold uppercase mb-1.5">
                Preferred Sell / Pickup Date
              </label>
              <input
                id="lot-date"
                type="date"
                value={preferredSellDate}
                onChange={(e) => setPreferredSellDate(e.target.value)}
                className="w-full rounded-xl border-2.5 border-ink bg-paper px-3.5 py-2.5 font-mono text-base font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="lot-loc" className="block text-xs font-extrabold uppercase mb-1.5">
                Village / Farm Pickup Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 h-5 w-5 text-ink/60" aria-hidden="true" />
                <input
                  id="lot-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Vemagal, Kolar"
                  className="w-full rounded-xl border-2.5 border-ink bg-paper pl-10 pr-3.5 py-2.5 text-base font-bold"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="ink" size="lg" onClick={handleNextStep1}>
              Next: Quality Photo & Grade
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card tone="card" padding="lg" className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-extrabold">
              2. Upload Produce Photo for AI Quality Assessment
            </h2>
            <p className="text-sm font-medium text-ink/80">
              Verified grading boosts buyer trust and avoids unfair mandi deductions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-3 border-dashed border-ink bg-paper p-6 text-center hover:bg-muted transition-colors">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-ink bg-marigold">
                <Upload className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className="font-display text-base font-extrabold">
                Upload Produce Photo
              </span>
              <span className="text-xs font-medium text-ink/75">
                JPG / PNG crate or heap snapshot
              </span>
              <input type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
            </label>

            <div className="flex flex-col justify-between rounded-2xl border-2.5 border-ink bg-muted p-4 space-y-3">
              <p className="font-display text-sm font-extrabold uppercase">
                Or Run Instant Demo Camera Scan:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(['A', 'B', 'C'] as QualityGrade[]).map((g) => (
                  <Button
                    key={g}
                    type="button"
                    size="sm"
                    variant={grade === g && hasAnalyzed ? 'ink' : 'card'}
                    onClick={() => triggerMockPhotoScan(`sample_grade_${g}.jpg`, g)}
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Grade {g}
                  </Button>
                ))}
              </div>
              <p className="text-xs font-medium text-ink/75">
                Simulates computer-vision color, size uniformity & defect check.
              </p>
            </div>
          </div>

          {analyzingPhoto && (
            <div className="rounded-xl border-2 border-ink bg-sky p-4 text-sm font-extrabold animate-pulse">
              Analyzing crate brightness, size uniformity & moisture indicators...
            </div>
          )}

          {hasAnalyzed && !analyzingPhoto && (
            <Card tone="marigold" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold uppercase">
                    AI QUALITY REPORT • {photoPreviewName}
                  </span>
                  <div className="mt-1 flex items-center gap-2.5">
                    <GradeBadge grade={grade} score={GRADE_PROFILES[grade].score} />
                    <span className="font-display text-base font-extrabold">
                      {GRADE_PROFILES[grade].label}
                    </span>
                  </div>
                </div>
                <ConfidenceRing score={GRADE_PROFILES[grade].score} size={74} label="Quality" />
              </div>
              <ul className="space-y-1 text-xs font-bold">
                {GRADE_PROFILES[grade].notes.map((note) => (
                  <li key={note} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-leaf shrink-0" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <Button variant="card" size="md" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button variant="ink" size="lg" onClick={handleNextStep2}>
              {hasAnalyzed ? 'Next: Net Value & Publish' : 'Run AI Quality Grade'}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card tone="card" padding="lg" className="space-y-5">
          <div>
            <Badge tone="leaf">
              <Sparkles className="h-3.5 w-3.5" />
              STEP 3: PRICE & PUBLISH LOT
            </Badge>
            <h2 className="mt-2 font-display text-2xl font-extrabold">
              Review Lot & Net Realisation Estimate
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border-2 border-ink bg-paper p-4 sm:grid-cols-4 text-xs">
            <div>
              <span className="font-bold uppercase text-ink/65">Crop</span>
              <div className="mt-0.5 font-display text-base font-extrabold">
                {crop.emoji} {crop.name.split(' (')[0]}
              </div>
            </div>
            <div>
              <span className="font-bold uppercase text-ink/65">Quantity</span>
              <div className="mt-0.5 font-mono text-base font-extrabold">{numericQty} qtl</div>
            </div>
            <div>
              <span className="font-bold uppercase text-ink/65">Verified Grade</span>
              <div className="mt-1">
                <GradeBadge grade={grade} score={GRADE_PROFILES[grade].score} />
              </div>
            </div>
            <div>
              <span className="font-bold uppercase text-ink/65">Best Mandi Match</span>
              <div className="mt-0.5 font-display text-base font-extrabold text-leaf">
                {marketPreview?.market.shortName}
              </div>
            </div>
          </div>

          {marketPreview && (
            <div className="rounded-xl border-2 border-ink bg-leaf/15 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase text-leaf">
                  Net Realisation Engine Estimate
                </p>
                <p className="font-display text-lg font-extrabold">
                  Expected Take-Home: {formatINR(marketPreview.netRealisationTotal)} (
                  {formatINR(marketPreview.netRealisationPerQtl)}/qtl net)
                </p>
              </div>
              <span className="font-mono text-xs font-bold rounded-lg border-2 border-ink bg-card px-3 py-1.5">
                {marketPreview.confidenceScore}% Confidence
              </span>
            </div>
          )}

          <div>
            <label htmlFor="ask-price" className="block text-xs font-extrabold uppercase mb-1.5">
              Your Asking Price (₹ / quintal)
            </label>
            <input
              id="ask-price"
              type="number"
              min={100}
              value={askingPrice}
              onChange={(e) => setAskingPrice(e.target.value)}
              className="w-full max-w-xs rounded-xl border-2.5 border-ink bg-paper px-3.5 py-2.5 font-mono text-xl font-extrabold"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button variant="card" size="md" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="card" size="lg" onClick={() => handleSubmitLot(false)}>
                Save Draft (Created)
              </Button>
              <Button variant="leaf" size="lg" onClick={() => handleSubmitLot(true)}>
                <CheckCircle2 className="h-5 w-5" />
                Publish to Mandi (Listed)
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
