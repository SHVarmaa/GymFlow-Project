import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Plus, Search, Filter } from 'lucide-react';
import { useMembers } from '@/hooks/useMembers';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import type { User } from '@gymflow/shared';

const STATUS_OPTIONS = ['all', 'active', 'inactive'];

function AddMemberModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Add new member" size="md">
      <p className="text-sm text-gray-500 mb-4">
        In the live version, this form creates a real member account with email verification.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Input label="First name" placeholder="Ravi" />
        <Input label="Last name" placeholder="Mehta" />
      </div>
      <div className="mt-3">
        <Input label="Email" type="email" placeholder="ravi@example.com" />
      </div>
      <div className="mt-3">
        <Input label="Phone" placeholder="+91 98765 43210" />
      </div>
      <div className="flex gap-2 justify-end pt-4">
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button onClick={onClose}>Add member (demo)</Button>
      </div>
    </Modal>
  );
}

export default function Members() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);

  const { data } = useMembers({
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
            <p className="font-semibold text-gray-900">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-400">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (_, row) => (
        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full capitalize">
          {row.role.toLowerCase().replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (_, row) => <Badge status={row.isActive ? 'ACTIVE' : 'INACTIVE'} dot />,
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      sortable: true,
      render: (_, row) => (
        <span className="text-gray-500">{format(new Date(row.joinedAt), 'MMM d, yyyy')}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (_, row) => (
        <span className="text-gray-500">{row.phone ?? '—'}</span>
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Members</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data?.total ?? 0} total members</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add member
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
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
            <Filter className="h-4 w-4 text-gray-400 shrink-0" />
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => { setStatusFilter(opt); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === opt
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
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
