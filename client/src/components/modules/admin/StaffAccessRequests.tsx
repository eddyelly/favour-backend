import { useEffect, useState, type FormEvent } from 'react';
import { ClipboardCheck, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '../../common/Button';
import { MultiSelectMenu } from '../../common/MultiSelectMenu';

type AccessRequest = { id: string; firstName: string; lastName: string; email: string; requestedRoles: string[]; reason: string; status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED' };
const api = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';
const roles = ['SYSTEM_ADMIN', 'SCHOOL_ADMIN', 'HEAD_TEACHER', 'ACADEMIC_OFFICER', 'TEACHER', 'CLASS_TEACHER', 'FINANCE_OFFICER', 'PROCUREMENT_OFFICER', 'STOREKEEPER'];
const messageFor = (body: any, fallback: string) => {
  const details = body?.error?.details;
  return Array.isArray(details) && details.length
    ? details.map((detail: { field: string; message: string }) => `${detail.field}: ${detail.message}`).join(' ')
    : body?.error?.message ?? fallback;
};

export function StaffAccessRequests({ principalView = false }: { principalView?: boolean }) {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', roles: ['TEACHER'], reason: '' });
  const load = async () => {
    try {
      const response = await fetch(`${api}/api/v1/staff-access-requests`, { credentials: 'include' });
      const body = await response.json().catch(() => ({}));
      if (response.ok) setRequests(body.requests); else setNotice(messageFor(body, 'Unable to load access requests.'));
    } catch {
      setNotice('Cannot reach the API. Start the server with npm run dev:server, then refresh this page.');
    }
  };
  useEffect(() => { void load(); }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setNotice('');
    try {
      const response = await fetch(`${api}/api/v1/staff-access-requests`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) return setNotice(messageFor(body, 'Unable to submit this request.'));
      setShowForm(false); setForm({ firstName: '', lastName: '', email: '', phone: '', roles: ['TEACHER'], reason: '' }); setNotice('Request submitted for Principal approval.'); void load();
    } catch {
      setNotice('Cannot reach the API. Start the server with npm run dev:server, then submit again.');
    }
  };
  const execute = async (id: string) => {
    const response = await fetch(`${api}/api/v1/staff-access-requests/${id}/execute`, { method: 'POST', credentials: 'include' });
    const body = await response.json().catch(() => ({}));
    setNotice(response.ok ? `One-time password: ${body.temporaryPassword}` : messageFor(body, 'Unable to execute this request.'));
    if (response.ok) void load();
  };
  const decide = async (id: string, approved: boolean) => {
    const response = await fetch(`${api}/api/v1/staff-access-requests/${id}/decision`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approved }) });
    const body = await response.json().catch(() => ({}));
    setNotice(response.ok ? `Request ${approved ? 'approved' : 'rejected'}.` : messageFor(body, 'Unable to record this decision.'));
    if (response.ok) void load();
  };
  return <section className="mt-7 border-t border-line pt-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><h3 className="dashboard-heading">Live staff-access requests</h3><p className="mt-1 text-xs text-fg-3">{principalView ? 'Review pending requests and authorize access for the school.' : 'Principal approval is required before a System Administrator can provision an account.'}</p></div>{!principalView && <Button onClick={() => setShowForm((value) => !value)} size="sm" icon={<Plus size={15}/>}>Request staff access</Button>}</div>
    {notice && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>}
    {!principalView && showForm && <form onSubmit={submit} className="mt-4 grid gap-3 rounded-xl border border-line bg-subtle/40 p-4 sm:grid-cols-2">
      <input required placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })}/><input required placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })}/><input required type="email" placeholder="Work email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/><input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}/>
      <MultiSelectMenu value={form.roles} options={roles} onChange={(roles) => setForm({ ...form, roles })} ariaLabel="Requested roles" className="w-full"/><textarea required minLength={5} placeholder="Reason for access" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="min-h-24 text-sm"/><Button type="submit" className="sm:w-fit">Submit for approval</Button>
    </form>}
    <div className="mt-4 space-y-2">{requests.map((request) => <article key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4 text-sm"><div><b className="text-fg">{request.firstName} {request.lastName}</b><span className="ml-2 text-fg-3">{request.email}</span><p className="mt-1 text-xs text-fg-2">{request.requestedRoles.join(', ').replaceAll('_', ' ')} · {request.reason}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-subtle px-2 py-1 text-[11px] font-bold text-fg-2">{request.status}</span>{principalView && request.status === 'PENDING' && <><Button onClick={() => void decide(request.id, false)} variant="outline" size="sm">Reject</Button><Button onClick={() => void decide(request.id, true)} size="sm">Approve</Button></>}{!principalView && request.status === 'APPROVED' && <Button onClick={() => void execute(request.id)} size="sm" icon={<ShieldCheck size={14}/>}>Provision</Button>}</div></article>)}{!requests.length && <div className="rounded-xl border border-dashed border-line py-8 text-center text-sm text-fg-3"><ClipboardCheck className="mx-auto mb-2 h-5 w-5"/>No live access requests yet.</div>}</div>
  </section>;
}
