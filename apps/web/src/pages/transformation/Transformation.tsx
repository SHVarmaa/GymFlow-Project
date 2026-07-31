import { useState } from 'react';
import { Camera, PlusCircle } from 'lucide-react';

// ─── Body Silhouette SVG ──────────────────────────────────────────────────────

function BodySilhouette({ weight }: { weight: number }) {
  const t = Math.max(0, Math.min(1, (weight - 50) / 80)); // 0 at 50kg, 1 at 130kg
  const torsoRx = 25 + t * 30; // 25 to 55 per spec
  const torsoRy = 55 + t * 10; // 55 to 65

  return (
    <svg
      viewBox="0 0 220 400"
      className="w-40 mx-auto"
      style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.08))' }}
    >
      {/* Shadow */}
      <ellipse cx={110} cy={390} rx={40 + t * 15} ry={6} fill="#e2e8f0" />
      {/* Head */}
      <circle cx={110} cy={40} r={26} fill="#94a3b8" />
      {/* Hair */}
      <ellipse cx={110} cy={17} rx={26} ry={9} fill="#64748b" />
      {/* Neck */}
      <rect x={102} y={64} width={16} height={15} rx={4} fill="#94a3b8" />
      {/* Left arm */}
      <rect x={110 - torsoRx - 14} y={98} width={13} height={80} rx={6.5} fill="#94a3b8" />
      {/* Right arm */}
      <rect x={110 + torsoRx + 1}  y={98} width={13} height={80} rx={6.5} fill="#94a3b8" />
      {/* Torso */}
      <ellipse cx={110} cy={150 + torsoRy * 0.4} rx={torsoRx} ry={torsoRy} fill="#94a3b8" />
      {/* Hip area */}
      <ellipse cx={110} cy={150 + torsoRy * 0.4 + torsoRy * 0.7} rx={torsoRx * 0.82} ry={14} fill="#7c8fa0" />
      {/* Left leg */}
      <rect x={87}  y={150 + torsoRy * 0.4 + torsoRy * 0.75} width={19} height={105} rx={9.5} fill="#94a3b8" />
      {/* Right leg */}
      <rect x={114} y={150 + torsoRy * 0.4 + torsoRy * 0.75} width={19} height={105} rx={9.5} fill="#94a3b8" />
    </svg>
  );
}

// ─── Section 1: Weight Visualizer ─────────────────────────────────────────────

const HEIGHT_M = 1.75;

function getBmiCategory(bmi: number): { label: string; color: string; textColor: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'bg-blue-400',   textColor: 'text-blue-700'   };
  if (bmi < 25)   return { label: 'Normal',       color: 'bg-green-500',  textColor: 'text-green-700'  };
  if (bmi < 30)   return { label: 'Overweight',   color: 'bg-yellow-500', textColor: 'text-yellow-700' };
  return            { label: 'Obese',         color: 'bg-red-500',    textColor: 'text-red-700'    };
}

function getBmiMeterPercent(bmi: number): number {
  // Scale: 15 (min) to 40 (max) → 0% to 100%
  return Math.max(0, Math.min(100, ((bmi - 15) / 25) * 100));
}

function WeightVisualizer() {
  const [weight, setWeight] = useState(85);
  const bmi = parseFloat((weight / (HEIGHT_M * HEIGHT_M)).toFixed(1));
  const cat = getBmiCategory(bmi);
  const meterPct = getBmiMeterPercent(bmi);

  return (
    <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
      <h2 className="text-base font-bold text-gray-900 mb-1">How will I look at my goal weight?</h2>
      <p className="text-sm text-gray-500 mb-6">Drag the slider to see how your body shape changes</p>

      <div className="flex flex-col lg:flex-row gap-8 items-center">
        {/* Silhouette */}
        <div className="shrink-0 w-48 flex flex-col items-center gap-2">
          <BodySilhouette weight={weight} />
          <div className="text-3xl font-black text-gray-900 mt-2">{weight} kg</div>
        </div>

        {/* Controls + BMI */}
        <div className="flex-1 w-full space-y-6">
          {/* Slider */}
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>50 kg</span>
              <span className="font-semibold text-gray-700">{weight} kg</span>
              <span>130 kg</span>
            </div>
            <input
              type="range"
              min={50}
              max={130}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #2563eb ${((weight - 50) / 80) * 100}%, #e5e7eb ${((weight - 50) / 80) * 100}%)`,
              }}
            />
          </div>

          {/* BMI display */}
          <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-gray-500">BMI at {weight} kg</p>
                <p className="text-2xl font-black text-gray-900">{bmi}</p>
              </div>
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${cat.textColor} bg-opacity-10`}
                style={{ backgroundColor: cat.color.replace('bg-', '').includes('green') ? '#dcfce7' : cat.color.includes('blue') ? '#dbeafe' : cat.color.includes('yellow') ? '#fef9c3' : '#fee2e2' }}
              >
                {cat.label}
              </span>
            </div>

            {/* BMI meter */}
            <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'linear-gradient(to right, #60a5fa 0%, #22c55e 30%, #eab308 55%, #ef4444 80%)' }}>
              <div
                className="absolute top-1/2 -translate-y-1/2 h-5 w-1.5 rounded-full bg-white shadow-md border border-gray-300 transition-all duration-200"
                style={{ left: `${meterPct}%`, transform: 'translate(-50%, -50%)' }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>Under</span>
              <span>Normal</span>
              <span>Over</span>
              <span>Obese</span>
            </div>

            <p className="mt-3 text-sm text-gray-600">
              At <strong>{weight} kg</strong>, your BMI would be <strong>{bmi}</strong> —{' '}
              <span className={cat.textColor}>{cat.label}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Section 2: Progress Photos Timeline ─────────────────────────────────────

const PROGRESS_PHOTOS = [
  {
    label: 'Day 1',
    date: 'Jan 2025',
    weight: '85 kg',
    notes: 'Starting point — ready to commit',
    src: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&q=80',
  },
  {
    label: 'Month 3',
    date: 'Apr 2025',
    weight: '80 kg',
    notes: 'Down 5kg — feeling the difference',
    src: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80',
  },
  {
    label: 'Month 6',
    date: 'Jul 2025',
    weight: '75 kg',
    notes: 'Consistent gains, visible abs forming',
    src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80',
  },
];

function ProgressTimeline() {
  return (
    <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
      <h2 className="text-base font-bold text-gray-900 mb-1">Your Progress Journey</h2>
      <p className="text-sm text-gray-500 mb-6">Document your transformation with progress photos</p>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {PROGRESS_PHOTOS.map((photo) => (
          <div key={photo.date} className="shrink-0 w-52 rounded-xl border border-gray-200 overflow-hidden">
            <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
              <img
                src={photo.src}
                alt={`Progress ${photo.date}`}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <div className="absolute top-2 left-2">
                <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-sm px-2 py-0.5 text-xs font-bold text-gray-800">
                  {photo.label}
                </span>
              </div>
            </div>
            <div className="p-3">
              <p className="text-xs font-semibold text-gray-600">{photo.date}</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">{photo.weight}</p>
              <p className="text-xs text-gray-500 mt-1 leading-tight">{photo.notes}</p>
            </div>
          </div>
        ))}

        {/* Add photo button */}
        <div className="shrink-0 w-52 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center p-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors group">
          <PlusCircle className="h-8 w-8 text-gray-400 group-hover:text-blue-500 transition-colors mb-2" />
          <p className="text-sm font-semibold text-gray-400 group-hover:text-blue-600 transition-colors text-center">Add Progress Photo</p>
          <p className="text-xs text-gray-400 text-center mt-1">Upload your current photo</p>
        </div>
      </div>
    </div>
  );
}

// ─── Section 3: Before / After Comparison Slider ─────────────────────────────

const BEFORE_URL = 'https://images.unsplash.com/photo-1583454155184-870a1f63aebc?w=500&q=80';
const AFTER_URL  = 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80';

function BeforeAfterSlider() {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
      <h2 className="text-base font-bold text-gray-900 mb-1">Before vs After</h2>
      <p className="text-sm text-gray-500 mb-6">Drag the slider to compare your transformation</p>

      <div className="relative w-full overflow-hidden rounded-xl select-none" style={{ aspectRatio: '16/9', maxHeight: '400px' }}>
        {/* Before image (full width, beneath) */}
        <img
          src={BEFORE_URL}
          alt="Before"
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />

        {/* After image (clipped from left) */}
        <img
          src={AFTER_URL}
          alt="After"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
          draggable={false}
        />

        {/* Labels */}
        <div className="absolute top-3 left-3 rounded-full bg-gray-900/70 backdrop-blur-sm px-3 py-1 text-xs font-bold text-white">
          BEFORE
        </div>
        <div className="absolute top-3 right-3 rounded-full bg-blue-600/90 backdrop-blur-sm px-3 py-1 text-xs font-bold text-white">
          AFTER
        </div>

        {/* Divider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        />

        {/* Handle circle */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-white shadow-lg flex items-center justify-center border-2 border-gray-200 pointer-events-none z-10"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="flex gap-0.5">
            <div className="flex flex-col gap-0.5">
              {[1,2,3].map(i => <div key={i} className="w-0.5 h-1 bg-gray-400 rounded" />)}
            </div>
            <div className="flex flex-col gap-0.5">
              {[1,2,3].map(i => <div key={i} className="w-0.5 h-1 bg-gray-400 rounded" />)}
            </div>
          </div>
        </div>

        {/* Range input (invisible, controls the slider) */}
        <input
          type="range"
          min={0}
          max={100}
          value={sliderPos}
          onChange={(e) => setSliderPos(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize"
        />
      </div>

      <p className="mt-3 text-xs text-gray-400 text-center">Drag left or right to compare before and after</p>
    </div>
  );
}

// ─── Section 4: Measurement Progress Bars ────────────────────────────────────

interface Measurement {
  label: string;
  start: number;
  current: number;
  goal: number;
  unit: string;
  reducing: boolean; // true if lower = better
}

const MEASUREMENTS: Measurement[] = [
  { label: 'Chest',  start: 108, current: 102, goal: 95,  unit: 'cm', reducing: true  },
  { label: 'Waist',  start: 90,  current: 85,  goal: 78,  unit: 'cm', reducing: true  },
  { label: 'Arms',   start: 32,  current: 34,  goal: 38,  unit: 'cm', reducing: false },
  { label: 'Thighs', start: 58,  current: 55,  goal: 52,  unit: 'cm', reducing: true  },
];

function measurementProgress(m: Measurement): number {
  if (m.reducing) {
    if (m.start === m.goal) return 100;
    return Math.max(0, Math.min(100, ((m.start - m.current) / (m.start - m.goal)) * 100));
  } else {
    if (m.goal === m.start) return 100;
    return Math.max(0, Math.min(100, ((m.current - m.start) / (m.goal - m.start)) * 100));
  }
}

function MeasurementBar({ m }: { m: Measurement }) {
  const pct = measurementProgress(m);
  const improvement = m.reducing
    ? ((m.start - m.current) / (m.start - m.goal) * 100).toFixed(0)
    : ((m.current - m.start) / (m.goal - m.start) * 100).toFixed(0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-800">{m.label}</span>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-500">Start <strong className="text-gray-700">{m.start}{m.unit}</strong></span>
          <span className="text-blue-600 font-bold">Now {m.current}{m.unit}</span>
          <span className="text-green-600">Goal {m.goal}{m.unit}</span>
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-700 font-semibold">{improvement}% there</span>
        </div>
      </div>
      {/* Bar */}
      <div className="relative h-3 rounded-full bg-gray-100 overflow-visible">
        {/* Filled progress */}
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
        {/* Start marker */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 h-4 w-1 rounded-full bg-gray-400" />
        {/* Current marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-1.5 rounded-full bg-blue-600 shadow-sm"
          style={{ left: `${pct}%` }}
        />
        {/* Goal marker */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 h-4 w-1 rounded-full bg-green-500" />
      </div>
      <div className="flex justify-between text-[10px] text-gray-400">
        <span>Start</span>
        <span>Goal</span>
      </div>
    </div>
  );
}

function MeasurementProgress() {
  return (
    <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
      <h2 className="text-base font-bold text-gray-900 mb-1">Body Measurements Progress</h2>
      <p className="text-sm text-gray-500 mb-6">Track your measurements from start to goal</p>

      <div className="space-y-6">
        {MEASUREMENTS.map((m) => (
          <MeasurementBar key={m.label} m={m} />
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Transformation() {
  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
          <Camera className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Body Transformation</h1>
          <p className="text-sm text-gray-500">Visualize your journey and track every milestone</p>
        </div>
      </div>

      {/* Section 1: Weight Visualizer */}
      <WeightVisualizer />

      {/* Section 2: Progress Photos */}
      <ProgressTimeline />

      {/* Section 3: Before / After */}
      <BeforeAfterSlider />

      {/* Section 4: Measurements */}
      <MeasurementProgress />
    </div>
  );
}
