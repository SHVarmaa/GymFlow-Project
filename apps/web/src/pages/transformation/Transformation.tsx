import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Camera, Upload } from 'lucide-react';
import { MOCK_TRANSFORMATION_PHOTOS, MOCK_PHOTO_COLORS } from '@/lib/mockData';

type PhotoType = 'FRONT' | 'SIDE' | 'BACK';
const PHOTO_TYPES: PhotoType[] = ['FRONT', 'SIDE', 'BACK'];

const TYPE_LABELS: Record<PhotoType, string> = {
  FRONT: 'Front view',
  SIDE: 'Side view',
  BACK: 'Back view',
};

function MockPhotoCard({ type, date, weight, isLatest }: { type: PhotoType; date: string; weight?: number; isLatest?: boolean }) {
  const colors = MOCK_PHOTO_COLORS[type];
  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      <div className="aspect-[3/4] relative flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}>
        <div className="text-center">
          <Camera className="h-10 w-10 mx-auto mb-2 opacity-40" style={{ color: '#64748b' }} />
          <p className="text-xs font-semibold text-gray-500 opacity-70">{TYPE_LABELS[type]}</p>
          {isLatest && (
            <span className="mt-2 inline-block text-xs bg-white/60 backdrop-blur px-2 py-0.5 rounded-full text-gray-600 font-medium">
              Latest
            </span>
          )}
        </div>
        <button className="absolute bottom-3 right-3 flex items-center justify-center h-9 w-9 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow">
          <Upload className="h-4 w-4" />
        </button>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-gray-900 capitalize">{type.toLowerCase()}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {format(new Date(date), 'MMM d, yyyy')}
          {weight && ` · ${weight} kg`}
        </p>
      </div>
    </div>
  );
}

export default function Transformation() {
  // Group photos by month
  const allPhotos = MOCK_TRANSFORMATION_PHOTOS;
  const groups = allPhotos.reduce<Record<string, typeof allPhotos>>((acc, p) => {
    const key = format(new Date(p.takenAt), 'MMMM yyyy');
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  // Latest photos per type
  const latestByType = (type: PhotoType) =>
    allPhotos.filter((p) => p.type === type).sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())[0];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Body transformation</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track your visual progress over time</p>
      </div>

      {/* Current photos */}
      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Latest photos</h2>
        <div className="grid grid-cols-3 gap-4">
          {PHOTO_TYPES.map((type) => {
            const latest = latestByType(type);
            return (
              <MockPhotoCard
                key={type}
                type={type}
                date={latest?.takenAt ?? new Date().toISOString()}
                weight={latest?.weightAtTime}
                isLatest
              />
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      {Object.keys(groups).length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Timeline</h2>
          <div className="space-y-6">
            {Object.entries(groups).map(([month, photos]) => (
              <div key={month}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-px flex-1 bg-gray-100" />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{month}</span>
                  <div className="h-px flex-1 bg-gray-100" />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                  {photos.map((p) => {
                    const colors = MOCK_PHOTO_COLORS[p.type as PhotoType];
                    return (
                      <div key={p.id} className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer">
                        <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}>
                          <p className="text-xs font-semibold text-gray-500 opacity-60 capitalize">{p.type.toLowerCase()}</p>
                        </div>
                        <div className="absolute inset-0 bg-gray-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                          <span className="text-xs text-white capitalize font-medium">{p.type.toLowerCase()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Info note */}
      <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 text-sm text-blue-700">
        In the live app, this section lets you upload actual photos and compare before/after with a drag slider.
        Photo storage is private and secure.
      </div>
    </div>
  );
}
