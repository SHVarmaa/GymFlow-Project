import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Camera, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTransformationPhotos, useUploadTransformationPhoto } from '@/hooks/useProgress';
import { Button } from '@/components/ui/Button';
import type { TransformationPhoto } from '@gymflow/shared';

type PhotoType = 'FRONT' | 'SIDE' | 'BACK';

const PHOTO_TYPES: PhotoType[] = ['FRONT', 'SIDE', 'BACK'];

function PhotoUploadCard({
  type,
  photo,
  onUpload,
}: {
  type: PhotoType;
  photo?: TransformationPhoto;
  onUpload: (file: File, type: PhotoType) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="rounded-2xl bg-surface-900 border border-white/8 overflow-hidden">
      <div className="aspect-[3/4] relative">
        {photo ? (
          <img src={photo.photoUrl} alt={type} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-gray-600 bg-surface-950">
            <Camera className="h-10 w-10" />
            <span className="text-sm">No photo yet</span>
          </div>
        )}
        <button
          onClick={() => inputRef.current?.click()}
          className="absolute bottom-3 right-3 flex items-center justify-center h-9 w-9 rounded-xl bg-primary-500 text-white shadow-glow-blue hover:bg-primary-600 transition-colors"
        >
          <Upload className="h-4 w-4" />
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file, type);
          }}
        />
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-white capitalize">{type.toLowerCase()}</p>
        {photo && (
          <p className="text-xs text-gray-500 mt-0.5">
            {format(new Date(photo.takenAt), 'MMM d, yyyy')}
            {photo.weightAtTime && ` · ${photo.weightAtTime} kg`}
          </p>
        )}
      </div>
    </div>
  );
}

function BeforeAfterSlider({
  before,
  after,
}: {
  before: TransformationPhoto;
  after: TransformationPhoto;
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pos = ((e.clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, pos)));
  };

  return (
    <div
      ref={containerRef}
      className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-ew-resize select-none"
      onMouseMove={handleMouseMove}
    >
      <img src={after.photoUrl} alt="After" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${sliderPos}%` }}>
        <img src={before.photoUrl} alt="Before" className="absolute inset-0 w-full h-full object-cover" style={{ width: `${10000 / sliderPos}%`, maxWidth: 'none' }} />
      </div>
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 bg-white rounded-full px-2 py-1 shadow">
          <ChevronLeft className="h-3 w-3 text-gray-800" />
          <ChevronRight className="h-3 w-3 text-gray-800" />
        </div>
      </div>
      <div className="absolute top-3 left-3 text-xs font-semibold text-white bg-black/50 px-2 py-1 rounded-full">Before</div>
      <div className="absolute top-3 right-3 text-xs font-semibold text-white bg-black/50 px-2 py-1 rounded-full">After</div>
    </div>
  );
}

export default function Transformation() {
  const { data: photos, isLoading } = useTransformationPhotos();
  const uploadPhoto = useUploadTransformationPhoto();

  const handleUpload = (file: File, type: PhotoType) => {
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('type', type);
    uploadPhoto.mutate(formData);
  };

  const latestByType = (type: PhotoType) =>
    photos?.filter((p) => p.type === type).sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())[0];

  const earliest = (type: PhotoType) =>
    photos?.filter((p) => p.type === type).sort((a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime())[0];

  const frontBefore = earliest('FRONT');
  const frontAfter = latestByType('FRONT');
  const showComparison = frontBefore && frontAfter && frontBefore.id !== frontAfter.id;

  const timeline = [...(photos ?? [])].sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime());
  const timelineGroups = timeline.reduce<Record<string, TransformationPhoto[]>>((acc, p) => {
    const key = format(new Date(p.takenAt), 'MMMM yyyy');
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Body transformation</h1>
        <p className="text-sm text-gray-400 mt-0.5">Track your visual progress over time</p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white mb-3">Latest photos</h2>
        {isLoading ? (
          <div className="grid grid-cols-3 gap-4">
            {PHOTO_TYPES.map((t) => (
              <div key={t} className="aspect-[3/4] rounded-2xl bg-surface-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {PHOTO_TYPES.map((type) => (
              <PhotoUploadCard
                key={type}
                type={type}
                photo={latestByType(type)}
                onUpload={handleUpload}
              />
            ))}
          </div>
        )}
      </div>

      {showComparison && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Before / After comparison</h2>
          <div className="max-w-xs mx-auto">
            <BeforeAfterSlider before={frontBefore} after={frontAfter} />
            <p className="text-center text-xs text-gray-500 mt-3">Drag the slider to compare</p>
          </div>
        </motion.div>
      )}

      {Object.keys(timelineGroups).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Timeline</h2>
          <div className="space-y-6">
            {Object.entries(timelineGroups).map(([month, monthPhotos]) => (
              <div key={month}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-px flex-1 bg-white/8" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{month}</span>
                  <div className="h-px flex-1 bg-white/8" />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                  {monthPhotos.map((p) => (
                    <div key={p.id} className="group relative aspect-square rounded-xl overflow-hidden">
                      <img src={p.photoUrl} alt={p.type} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                        <span className="text-xs text-white capitalize">{p.type.toLowerCase()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
