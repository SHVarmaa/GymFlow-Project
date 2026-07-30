import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Plus, Search, Filter, Users } from 'lucide-react';
import { useMembers, useCreateMember } from '@/hooks/useMembers';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import type { User, Gender } from '@gymflow/shared';

const STATUS_OPTIONS = ['all', 'active', 'inactive'];

function AddMemberModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createMember = useCreateMember();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    password: '', gender: 'PREFER_NOT_TO_SAY' as Gender, branchId: '',
    role: 'MEMBER' as const,
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMember.mutate(form as Parameters<typeof createMember.mutate>[0], {
      onSuccess: onClose,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Add new member" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="First name" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} required />
          <Input label="Last name" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
        </div>
        <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
        <Input label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <Input label="Password" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} required />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Gender</label>
          <select
            value={form.gender}
            onChange={(e) => set('gender', e.target.value as Gender)}
            className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none"
          >
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
            <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
          </select>
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={createMember.isPending}>Add member</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Members() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);

  const { data, isLoading } = useMembers({
    search,
    isActive: statusFilter === 'all' ? undefined : statusFilter === 'active',
    page,
    limit: 20,
  });

  const columns: Column<User>[] = [
    {
      key: 'firstName',
      header: 'Member',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <Avatar src={row.photoUrl} firstName={row.firstName} lastName={row.lastName} size="sm" />
          <div>
            <p className="font-medium text-white">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (_, row) => (
        <span className="text-xs text-gray-400 capitalize">{row.role.toLowerCase().replace('_', ' ')}</span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (_, row) => (
        <Badge status={row.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
      ),
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      sortable: true,
      render: (_, row) => (
        <span className="text-gray-400">{format(new Date(row.joinedAt), 'MMM d, yyyy')}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (_, row) => (
        <span className="text-gray-400">{row.phone ?? '—'}</span>
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Members</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {data?.total ?? 0} total members
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add member
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-5"
      >
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <Input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            leftIcon={<Search className="h-4 w-4" />}
            className="sm:max-w-xs"
          />
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500 shrink-0" />
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => { setStatusFilter(opt); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === opt
                    ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          data={data?.data ?? []}
          columns={columns}
          loading={isLoading}
          total={data?.total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          keyExtractor={(r) => r.id}
          onRowClick={(r) => navigate(`/members/${r.id}`)}
          emptyMessage="No members found"
        />
      </motion.div>

      <AddMemberModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
