import { useEffect, useState } from 'react';
import { Power } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { formatDateTime } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import type { UserDto } from '../../types';

export function ManageCustomersPage() {
  const [customers, setCustomers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      setCustomers(await customerService.getAllCustomers());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleToggle = async (id: number) => {
    await customerService.toggleCustomerStatus(id);
    await loadCustomers();
  };

  if (loading) return <LoadingSpinner label="Loading customers..." />;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-serif font-bold text-[#183B2B]">Customers</h2>
        <p className="text-xs text-[#183B2B]/70 mt-0.5">
          View registered AquaBloom customers and manage account status.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B5E3B]/10 text-xs">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-[#F8F7EF]/40">
                <td className="py-3.5 px-4 font-bold text-[#183B2B]">{c.name}</td>
                <td className="py-3.5 px-4">{c.email}</td>
                <td className="py-3.5 px-4">{c.phone || '-'}</td>
                <td className="py-3.5 px-4 text-[#183B2B]/70">{formatDateTime(c.createdAt)}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleToggle(c.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E3B]/10 text-[#1B5E3B] hover:bg-[#1B5E3B] hover:text-white font-semibold transition"
                  >
                    <Power className="w-3.5 h-3.5" /> {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
