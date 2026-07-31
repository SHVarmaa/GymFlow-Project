import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { CircularRing } from '@/components/ui/CircularRing';
import { MOCK_PROGRESS_LOGS } from '@/lib/mockData';
import { ChevronDown, ChevronUp } from 'lucide-react';

const latest = MOCK_PROGRESS_LOGS[MOCK_PROGRESS_LOGS.length - 1];
const first = MOCK_PROGRESS_LOGS[0];

const weightChartData = MOCK_PROGRESS_LOGS.map((p) => ({
  date: format(new Date(p.recordedAt), 'MMM d'),
  weight: p.weight,
  bmi: p.bmi,
}));

const weightLost = (first.weight ?? 0) - (latest.weight ?? 0);
const bmiValue = latest.bmi ?? 0;
const bmiPct = Math.min(100, Math.max(0, ((bmiValue - 15) / (40 - 15)) * 100));
const bmiLabel = bmiValue < 18.5 ? 'Underweight' : bmiValue < 25 ? 'Normal' : bmiValue < 30 ? 'Overweight' : 'Obese';
const bmiColor = bmiValue < 18.5 ? '#3b82f6' : bmiValue < 25 ? '#16a34a' : bmiValue < 30 ? '#f59e0b' : '#dc2626';

interface Measurement {
  key: keyof typeof latest;
  label: string;
  unit: string;
  min: number;
  max: number;
  color: string;
}

const MEASUREMENTS: Measurement[] = [
  { key: 'chest', label: 'Chest', unit: 'cm', min: 80, max: 130, color: '#f97316' },
  { key: 'waist', label: 'Waist', unit: 'cm', min: 60, max: 110, color: '#dc2626' },
  { key: 'arms', label: 'Arms', unit: 'cm', min: 25, max: 50, color: '#8b5cf6' },
  { key: 'thighs', label: 'Thighs', unit: 'cm', min: 40, max: 75, color: '#16a34a' },
  { key: 'hips', label: 'Hips', unit: 'cm', min: 70, max: 120, color: '#f59e0b' },
];

export default function Progress() {
  const [showLogForm, setShowLogForm] = useState(false);
  const [logData, setLogData] = useState({
    weight: '',
    chest: '',
    waist: '',
    arms: '',
    thighs: '',
    notes: '',
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-stone-900">My Progress</h1>
        <p className="text-sm text-stone-500">
          Last logged: {format(new Date(latest.recordedAt), 'MMM d, yyyy')}
        </p>
      </div>

      {/* Row 1: Weight Ring + BMI Gauge */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Weight */}
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm flex flex-col items-center gap-3">
          <h3 className="text-sm font-semibold text-stone-700 self-start">Current Weight</h3>
          <CircularRing
            value={Math.max(0, 100 - (((latest.weight ?? 0) - 60) / ((first.weight ?? 0) - 60)) * 100)}
            size={140}
            strokeWidth={12}
            color="#f97316"
            label={`${latest.weight}kg`}
            sublabel="current"
          />
          <div className="flex gap-6 text-center">
            <div>
              <div className="text-lg font-black text-stone-800">{first.weight}kg</div>
              <div className="text-xs text-stone-500">Started</div>
            </div>
            <div>
              <div className="text-lg font-black text-green-600">-{weightLost.toFixed(1)}kg</div>
              <div className="text-xs text-stone-500">Lost</div>
            </div>
            <div>
              <div className="text-lg font-black text-orange-600">{latest.weight}kg</div>
              <div className="text-xs text-stone-500">Now</div>
            </div>
          </div>
        </div>

        {/* BMI */}
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm flex flex-col items-center gap-3">
          <h3 className="text-sm font-semibold text-stone-700 self-start">BMI Gauge</h3>
          <CircularRing
            value={bmiPct}
            size={140}
            strokeWidth={12}
            color={bmiColor}
            label={bmiValue.toFixed(1)}
            sublabel="BMI"
          />
          <div className="flex gap-4 text-center">
            <div>
              <div className="text-sm font-bold" style={{ color: bmiColor }}>{bmiLabel}</div>
              <div className="text-xs text-stone-500">Status</div>
            </div>
            <div>
              <div className="text-sm font-bold text-stone-700">{latest.bodyFatPercent}%</div>
              <div className="text-xs text-stone-500">Body Fat</div>
            </div>
            <div>
              <div className="text-sm font-bold text-stone-700">{latest.muscleMassKg}kg</div>
              <div className="text-xs text-stone-500">Muscle</div>
            </div>
          </div>
        </div>
      </div>

      {/* Weight Trend Chart */}
      <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-stone-700 mb-4">Weight Trend</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightChartData}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#78716c' }} tickLine={false} axisLine={false} />
              <YAxis
                domain={['dataMin - 2', 'dataMax + 2']}
                tick={{ fontSize: 10, fill: '#78716c' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}kg`}
              />
              <Tooltip
                formatter={(v: number) => [`${v}kg`, 'Weight']}
                contentStyle={{ borderRadius: '12px', border: '1px solid #fde8d8', fontSize: 12 }}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#f97316"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: 'white' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Measurements */}
      <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-stone-700 mb-4">Body Measurements</h3>
        <div className="space-y-4">
          {MEASUREMENTS.map((m) => {
            const val = Number(latest[m.key] ?? 0);
            const prevVal = Number(first[m.key] ?? 0);
            const pct = Math.min(100, Math.max(0, ((val - m.min) / (m.max - m.min)) * 100));
            const diff = val - prevVal;
            return (
              <div key={m.key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-stone-700">{m.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900">{val}{m.unit}</span>
                    <span className={`text-xs font-medium ${diff > 0 ? 'text-red-500' : 'text-green-600'}`}>
                      {diff > 0 ? '+' : ''}{diff.toFixed(1)}{m.unit}
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: m.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Log Measurements */}
      <div className="rounded-2xl border border-orange-100 bg-white shadow-sm overflow-hidden">
        <button
          onClick={() => setShowLogForm(!showLogForm)}
          className="flex w-full items-center justify-between px-6 py-4 hover:bg-orange-50 transition-colors"
        >
          <span className="text-sm font-semibold text-stone-700">Log Today's Measurements</span>
          {showLogForm ? <ChevronUp className="h-4 w-4 text-stone-400" /> : <ChevronDown className="h-4 w-4 text-stone-400" />}
        </button>

        {showLogForm && (
          <div className="px-6 pb-6 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-orange-50">
            {[
              { key: 'weight', label: 'Weight (kg)' },
              { key: 'chest', label: 'Chest (cm)' },
              { key: 'waist', label: 'Waist (cm)' },
              { key: 'arms', label: 'Arms (cm)' },
              { key: 'thighs', label: 'Thighs (cm)' },
            ].map((f) => (
              <div key={f.key} className="mt-4">
                <label className="block text-xs font-medium text-stone-500 mb-1">{f.label}</label>
                <input
                  type="number"
                  step="0.1"
                  value={logData[f.key as keyof typeof logData]}
                  onChange={(e) => setLogData((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={String(Number(latest[f.key as keyof typeof latest] ?? 0))}
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 outline-none focus:border-orange-400 transition-colors"
                />
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3 mt-4">
              <label className="block text-xs font-medium text-stone-500 mb-1">Notes</label>
              <textarea
                value={logData.notes}
                onChange={(e) => setLogData((prev) => ({ ...prev, notes: e.target.value }))}
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-900 outline-none focus:border-orange-400 transition-colors resize-none"
                rows={2}
                placeholder="How are you feeling today?"
              />
            </div>
            <div className="col-span-2 sm:col-span-3 flex gap-3">
              <button className="flex-1 rounded-xl bg-orange-500 py-2.5 text-sm font-bold text-white hover:bg-orange-600 transition-colors">
                Save Measurements
              </button>
              <button
                onClick={() => setShowLogForm(false)}
                className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
