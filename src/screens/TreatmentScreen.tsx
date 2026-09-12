import { FlaskConical, Leaf, ShieldCheck, Calendar, Sun, Droplets } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';

export function TreatmentScreen() {
  const { scans, selectedScanId } = useApp();
  const scan = scans.find((s) => s.id === selectedScanId);

  // NOTE: Placeholder treatment data for UI development.
  // Real treatment recommendations will be generated after disease detection is implemented.
  const treatments = [
    {
      title: 'Neem Oil Spray',
      description: 'Mix 5ml neem oil with 1 liter of water. Spray on affected leaves every 7 days.',
      icon: FlaskConical,
    },
    {
      title: 'Companion Planting',
      description: 'Plant basil or marigold nearby to naturally repel disease-carrying pests.',
      icon: Leaf,
    },
    {
      title: 'Crop Rotation',
      description: 'Rotate with non-host crops for 2-3 seasons to break disease cycles.',
      icon: Sun,
    },
  ];

  const prevention = [
    'Remove and destroy infected plant debris after harvest',
    'Ensure proper plant spacing for air circulation',
    'Avoid overhead irrigation to keep foliage dry',
    'Use disease-resistant crop varieties when available',
    'Apply organic mulch to prevent soil splash onto leaves',
  ];

  const schedule = [
    { day: 'Day 1', action: 'Apply neem oil spray to affected areas', icon: Droplets },
    { day: 'Day 7', action: 'Reapply neem oil and monitor progress', icon: Droplets },
    { day: 'Day 14', action: 'Remove severely infected leaves', icon: Leaf },
    { day: 'Day 21', action: 'Apply compost tea for plant immunity boost', icon: ShieldCheck },
  ];

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Treatment Information" />

      <div className="px-5 space-y-4">
        {/* Crop context */}
        <div className="card bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="font-bold text-neutral-900">{scan?.crop ?? 'Selected Crop'}</p>
              <p className="text-sm text-neutral-500">{scan?.disease ?? 'Disease information'}</p>
            </div>
          </div>
        </div>

        {/* Placeholder notice */}
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-accent-50 border border-accent-200">
          <Calendar className="w-4 h-4 text-accent-600 shrink-0" />
          <p className="text-xs text-accent-700">
            Treatment data shown is mock. Real recommendations will appear after AI detection is integrated.
          </p>
        </div>

        {/* Natural treatments */}
        <div>
          <h2 className="text-lg font-bold text-neutral-900 mb-3">Natural Treatments</h2>
          <div className="space-y-3">
            {treatments.map((treatment, idx) => {
              const Icon = treatment.icon;
              return (
                <div key={idx} className="card animate-slide-up" style={{ animationDelay: `${idx * 50}ms` }}>
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-success-100 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-success-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-neutral-900 text-sm mb-1">{treatment.title}</h3>
                      <p className="text-sm text-neutral-600 leading-relaxed">{treatment.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Treatment schedule */}
        <div>
          <h2 className="text-lg font-bold text-neutral-900 mb-3">Treatment Schedule</h2>
          <div className="card">
            <div className="space-y-4">
              {schedule.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-primary-600" />
                      </div>
                      {idx < schedule.length - 1 && (
                        <div className="w-0.5 h-6 bg-neutral-200 mt-1" />
                      )}
                    </div>
                    <div className="pt-2">
                      <p className="text-xs font-bold text-primary-600">{item.day}</p>
                      <p className="text-sm text-neutral-600">{item.action}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Prevention guidance */}
        <div>
          <h2 className="text-lg font-bold text-neutral-900 mb-3">Prevention Guidance</h2>
          <div className="card">
            <ul className="space-y-3">
              {prevention.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent-100 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-accent-600" />
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
