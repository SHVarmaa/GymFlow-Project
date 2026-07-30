import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Zap, Building2, MapPin, User, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface Step1Data { orgName: string; timezone: string; currency: string; country: string }
interface Step2Data { branchName: string; address: string; city: string; state: string; pincode: string; phone: string }
interface Step3Data { firstName: string; lastName: string; email: string; password: string }

const TIMEZONES = ['Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney'];
const CURRENCIES = ['INR', 'USD', 'GBP', 'EUR', 'AUD', 'JPY'];

const steps = [
  { icon: <Building2 className="h-5 w-5" />, label: 'Organisation' },
  { icon: <MapPin className="h-5 w-5" />, label: 'Branch' },
  { icon: <User className="h-5 w-5" />, label: 'Admin account' },
];

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore();
  const [step, setStep] = useState(0);
  const [step1, setStep1] = useState<Step1Data>({ orgName: '', timezone: 'Asia/Kolkata', currency: 'INR', country: 'India' });
  const [step2, setStep2] = useState<Step2Data>({ branchName: '', address: '', city: '', state: '', pincode: '', phone: '' });
  const [step3, setStep3] = useState<Step3Data>({ firstName: '', lastName: '', email: '', password: '' });

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/auth/register', { ...step1, branch: step2, admin: step3 });
      return data.data;
    },
    onSuccess: (data) => {
      setAuth.updateUser(data.user);
      toast.success('Organisation created! Welcome to GymFlow.');
      navigate('/', { replace: true });
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Registration failed';
      toast.error(msg);
    },
  });

  const nextStep = () => setStep((s) => Math.min(s + 1, 2));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 shadow-glow-blue">
            <Zap className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create your gym</h1>
          <p className="mt-1 text-sm text-gray-400">Set up your GymFlow organisation in 3 steps</p>
        </div>

        <div className="mb-6 flex items-center justify-center gap-3">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all ${
                  i < step
                    ? 'bg-accent-500 text-white'
                    : i === step
                    ? 'bg-primary-500 text-white ring-2 ring-primary-500/30'
                    : 'bg-surface-800 text-gray-500'
                }`}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`h-px w-8 transition-colors ${i < step ? 'bg-accent-500' : 'bg-surface-700'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-surface-900 border border-white/8 p-6 shadow-glass overflow-hidden">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <h2 className="text-base font-semibold text-white mb-4">Organisation details</h2>
                <Input
                  label="Organisation name"
                  value={step1.orgName}
                  onChange={(e) => setStep1((p) => ({ ...p, orgName: e.target.value }))}
                  placeholder="FitLife Gym"
                  required
                />
                <Input
                  label="Country"
                  value={step1.country}
                  onChange={(e) => setStep1((p) => ({ ...p, country: e.target.value }))}
                  placeholder="India"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-300">Timezone</label>
                    <select
                      value={step1.timezone}
                      onChange={(e) => setStep1((p) => ({ ...p, timezone: e.target.value }))}
                      className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary-500/50"
                    >
                      {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-300">Currency</label>
                    <select
                      value={step1.currency}
                      onChange={(e) => setStep1((p) => ({ ...p, currency: e.target.value }))}
                      className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary-500/50"
                    >
                      {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <Button onClick={nextStep} className="w-full mt-2" rightIcon={<ChevronRight className="h-4 w-4" />} disabled={!step1.orgName}>
                  Continue
                </Button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <h2 className="text-base font-semibold text-white mb-4">First branch details</h2>
                <Input label="Branch name" value={step2.branchName} onChange={(e) => setStep2((p) => ({ ...p, branchName: e.target.value }))} placeholder="Main Branch" required />
                <Input label="Address" value={step2.address} onChange={(e) => setStep2((p) => ({ ...p, address: e.target.value }))} placeholder="123 Fitness Street" />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="City" value={step2.city} onChange={(e) => setStep2((p) => ({ ...p, city: e.target.value }))} placeholder="Mumbai" />
                  <Input label="State" value={step2.state} onChange={(e) => setStep2((p) => ({ ...p, state: e.target.value }))} placeholder="Maharashtra" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Pincode" value={step2.pincode} onChange={(e) => setStep2((p) => ({ ...p, pincode: e.target.value }))} placeholder="400001" />
                  <Input label="Phone" value={step2.phone} onChange={(e) => setStep2((p) => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" />
                </div>
                <div className="flex gap-2 mt-2">
                  <Button variant="secondary" onClick={prevStep} leftIcon={<ChevronLeft className="h-4 w-4" />}>Back</Button>
                  <Button onClick={nextStep} className="flex-1" rightIcon={<ChevronRight className="h-4 w-4" />} disabled={!step2.branchName}>Continue</Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <h2 className="text-base font-semibold text-white mb-4">Admin account</h2>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="First name" value={step3.firstName} onChange={(e) => setStep3((p) => ({ ...p, firstName: e.target.value }))} placeholder="John" required />
                  <Input label="Last name" value={step3.lastName} onChange={(e) => setStep3((p) => ({ ...p, lastName: e.target.value }))} placeholder="Doe" />
                </div>
                <Input label="Email address" type="email" value={step3.email} onChange={(e) => setStep3((p) => ({ ...p, email: e.target.value }))} placeholder="admin@gym.com" required />
                <Input label="Password" type="password" value={step3.password} onChange={(e) => setStep3((p) => ({ ...p, password: e.target.value }))} placeholder="Min 8 characters" required />
                <div className="flex gap-2 mt-2">
                  <Button variant="secondary" onClick={prevStep} leftIcon={<ChevronLeft className="h-4 w-4" />}>Back</Button>
                  <Button
                    className="flex-1"
                    loading={isPending}
                    onClick={() => mutate()}
                    disabled={!step3.firstName || !step3.email || !step3.password}
                  >
                    Create organisation
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
