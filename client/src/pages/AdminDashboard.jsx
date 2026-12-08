import { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ArrowDownToLine, ArrowLeft, ArrowRight, BadgeCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardCheck, Clock3, FileText, Filter, LayoutDashboard, ListFilter, LogOut, Menu, Search, ShieldCheck, SlidersHorizontal, UserRound, Users, X, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Brand from '../components/Brand.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useSession, api, messageOf } from '../App.jsx';

const categories = ['Home cleaning', 'Plumbing', 'Electrical', 'Beauty & wellness', 'Moving & delivery', 'Handyman', 'Tutoring', 'Pet care', 'Other'];
const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'SP';
const formatDate = (date) => new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function AdminDashboard() {
  const { user, signOut } = useSession();
  const location = useLocation();
  const isDirectory = location.pathname.startsWith('/admin/directory');
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, incomplete: 0 });
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState(isDirectory ? 'all' : 'pending');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [review, setReview] = useState(null);

  useEffect(() => {
    setStatus(isDirectory ? 'all' : 'pending');
    if (!isDirectory) setCategory('');
    setPage(1);
  }, [isDirectory]);

  useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(search), 300); return () => clearTimeout(timer); }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 8 };
      if (status !== 'all') params.status = status;
      if (category) params.category = category;
      if (debouncedSearch) params.search = debouncedSearch;
      const [listResponse, statsResponse] = await Promise.all([api.get('/admin/providers', { params }), api.get('/admin/stats')]);
      setItems(listResponse.data.items); setPagination(listResponse.data); setStats(statsResponse.data);
    } catch (error) { toast.error(messageOf(error)); }
    finally { setLoading(false); }
}, [page, status, category, debouncedSearch]);

useEffect(() => { load(); }, [load]);

const selectProvider = async (provider) => {
  try { const { data } = await api.get(`/admin/providers/${provider._id}`); setSelected(data.user); }
  catch (error) { toast.error(messageOf(error)); }
};

const submitReview = async (decision, remark = '') => {
  if (!selected) return;
  try {
    await api.patch(`/admin/providers/${selected._id}/review`, { decision, remark });
    toast.success(decision === 'approved' ? 'Provider approved.' : 'Application returned with a note.');
    setSelected(null); setReview(null); await load();
  } catch (error) { toast.error(messageOf(error)); }
};

const downloadDoc = async (provider, doc) => {
  try {
    const { data } = await api.get(`/admin/providers/${provider._id}/documents/${doc._id}/file`, { responseType: 'blob' });
    const url = URL.createObjectURL(data); const link = document.createElement('a'); link.href = url; link.download = doc.originalName; link.click(); URL.revokeObjectURL(url);
  } catch (error) { toast.error(messageOf(error)); }
};

const setFilter = (value) => { setStatus(value); setPage(1); };
      const tabs = isDirectory
      ? [
      {id: 'all', label: 'All providers', count: stats.total },
      {id: 'approved', label: 'Approved', count: stats.approved },
      {id: 'pending', label: 'Awaiting review', count: stats.pending },
      {id: 'rejected', label: 'Needs updates', count: stats.rejected },
      {id: 'incomplete', label: 'Incomplete', count: stats.incomplete }
      ]
      : [
      {id: 'pending', label: 'Needs review', count: stats.pending },
      {id: 'all', label: 'All providers', count: stats.total },
      {id: 'approved', label: 'Approved', count: stats.approved },
      {id: 'rejected', label: 'Needs updates', count: stats.rejected }
      ];
      return <div className="app-frame admin-frame"><div className={`sidebar-backdrop ${menuOpen ? 'show' : ''}`} onClick={() => setMenuOpen(false)} /><aside className={`sidebar admin-sidebar ${menuOpen ? 'sidebar-open' : ''}`}><Brand /><div className="admin-workspace"><span className="workspace-logo"><LayoutDashboard size={17} /></span><span><strong>Gather Network</strong><small>ADMIN WORKSPACE</small></span><ChevronDown size={15} /></div><div className="sidebar-section-label">MANAGE</div><nav className="side-nav"><NavLink to="/admin" end onClick={() => setMenuOpen(false)}><ClipboardCheck size={17} />Applications<span className="nav-count">{stats.pending}</span></NavLink><NavLink to="/admin/directory" onClick={() => setMenuOpen(false)}><Users size={17} />Provider directory<span className="nav-count">{stats.total}</span></NavLink></nav><div className="sidebar-bottom"><div className="admin-secure"><ShieldCheck size={16} /><span>Admin access enabled</span></div><button className="user-switch" onClick={signOut}><span className="avatar avatar-admin">{initials(user.name)}</span><span className="user-switch-copy"><strong>{user.name}</strong><small>Administrator</small></span><LogOut size={16} /></button></div></aside>
        <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={19} /></button><div className="breadcrumb">Admin workspace <ChevronRight size={14} /><span>{isDirectory ? 'Provider directory' : 'Applications'}</span></div><div className="topbar-right"><span className="secure-label"><ShieldCheck size={15} /> Secure review</span><span className="avatar avatar-small avatar-admin">{initials(user.name)}</span></div></header>
          <div className="page-wrap admin-page-wrap"><div className="page-title-row admin-title"><div><div className="form-kicker">{isDirectory ? 'GATHER NETWORK / DIRECTORY' : 'GATHER NETWORK / ADMIN'}</div><h1>{isDirectory ? 'Provider directory' : 'Application review'}</h1><p>{isDirectory ? 'Browse, filter, and inspect every registered service provider.' : 'Review provider profiles and help great work get discovered.'}</p></div><div className="reviewing-pill"><span className="live-dot" /> {isDirectory ? `${stats.total} REGISTERED` : 'REVIEW QUEUE OPEN'}</div></div>
            <section className="stats-grid"><StatCard label="Total providers" value={stats.total} icon={Users} tone="green" /><StatCard label="Awaiting review" value={stats.pending} icon={Clock3} tone="amber" /><StatCard label="Approved" value={stats.approved} icon={BadgeCheck} tone="blue" /><StatCard label="Needs updates" value={stats.rejected} icon={CircleHelp} tone="rose" /></section>
              <section className="card applications-card" id={isDirectory ? 'directory' : 'applications'}><div className="application-head"><div><span className="card-label">{isDirectory ? 'REGISTERED SERVICE PROFILES' : 'THE WORK BEHIND THE APPLICATIONS'}</span><h2>{isDirectory ? 'All service providers' : 'Provider applications'}</h2></div><div className="queue-total"><span className="queue-ping" />{isDirectory ? `${stats.approved} approved · ${stats.incomplete} incomplete` : `${stats.pending} waiting in the queue`}</div></div>
                <div className="filter-bar"><div className="filter-tabs">{tabs.map(({ id, label, count }) => <button key={id} className={`filter-tab ${status === id ? 'active' : ''}`} onClick={() => setFilter(id)}>{label}<span>{count}</span></button>)}</div><div className="filter-tools">{isDirectory && <select className="category-select" aria-label="Filter by category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>}<label className="search-field"><Search size={16} /><input placeholder="Search providers…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /><kbd>⌘ K</kbd></label><button className="icon-button filter-button" title="Filter by status" onClick={() => setFilter(status === 'all' ? 'pending' : 'all')}><SlidersHorizontal size={16} /></button></div></div>
                <div className="table-scroll"><table className="provider-table"><thead><tr><th>PROVIDER</th><th>SERVICE & LOCATION</th><th>SUBMITTED</th><th>STATUS</th><th>DOCUMENTS</th><th></th></tr></thead><tbody>{loading ? <tr><td colSpan="6"><div className="table-loading"><span className="spinner" /> Loading applications…</div></td></tr> : items.length ? items.map((provider) => <tr key={provider._id} onClick={() => selectProvider(provider)}><td><div className="provider-identity"><span className="avatar provider-avatar">{initials(provider.name)}</span><span><strong>{provider.name}</strong><small>{provider.email}</small></span></div></td><td><span className="service-name">{provider.serviceCategories?.[0] || 'Services not added'}</span><small className="table-subline">{provider.location || 'Location not added'}</small></td><td><span className="date-main">{formatDate(provider.updatedAt)}</span><small className="table-subline">Profile updated</small></td><td><StatusBadge status={provider.status} /></td><td><span className="document-count"><FileText size={15} />{provider.documents?.length || 0}</span></td><td><button className="row-open" aria-label="Review provider"><ArrowRight size={16} /></button></td></tr>) : <tr><td colSpan="6"><div className="empty-table"><span><Filter size={20} /></span><strong>No providers found</strong><p>Try another filter or search term.</p></div></td></tr>}</tbody></table></div>
                <div className="table-footer"><span>Showing <strong>{items.length ? (page - 1) * pagination.limit + 1 : 0}–{Math.min(page * pagination.limit, pagination.total)}</strong> of <strong>{pagination.total}</strong> providers</span><div className="pagination"><button className="icon-button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={16} /></button><span>Page <strong>{page}</strong> of {Math.max(pagination.pages || 1, 1)}</span><button className="icon-button" disabled={page >= pagination.pages || loading} onClick={() => setPage((value) => value + 1)}><ChevronRight size={16} /></button></div></div>
              </section><div className="admin-footnote"><ShieldCheck size={15} /> Provider information is visible to your review team only. <span>Gather admin console · v1.0</span></div>
          </div>
        </main>
        {selected && <ProviderModal provider={selected} close={() => setSelected(null)} onDownload={downloadDoc} onReview={() => setReview({ decision: 'rejected', remark: '' })} onApprove={() => submitReview('approved')} />}
        {review && <ReviewModal review={review} onChange={setReview} onClose={() => setReview(null)} onSubmit={() => submitReview(review.decision, review.remark)} />}
      </div>;
}

      function StatCard({label, value, icon: Icon, tone }) {
  return <div className="card stat-card"><span className={`stat-icon stat-${tone}`}><Icon size={18} /></span><span className="stat-label">{label}</span><strong className="stat-value">{value.toLocaleString()}</strong><span className="stat-foot">Across the provider network</span></div>;
}

      function ProviderAvatar({provider}) {
  const [photoUrl, setPhotoUrl] = useState('');
  useEffect(() => {
        let active = true;
      let objectUrl = '';
      if (!provider.profilePhoto) {setPhotoUrl(''); return () => {active = false; }; }
      api.get(`/admin/providers/${provider._id}/photo`, {responseType: 'blob' }).then(({data}) => {
        objectUrl = URL.createObjectURL(data);
      if (active) setPhotoUrl(objectUrl);
      else URL.revokeObjectURL(objectUrl);
    }).catch(() => { if (active) setPhotoUrl(''); });
    return () => {active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [provider._id, provider.profilePhoto]);
      return <span className="avatar modal-avatar">{photoUrl ? <img className="provider-avatar-image" src={photoUrl} alt={`${provider.name} profile`} /> : initials(provider.name)}</span>;
}

      function ProviderModal({provider, close, onDownload, onReview, onApprove}) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && close()}><section className="provider-modal"><header className="modal-header"><div><div className="form-kicker">APPLICATION DETAILS</div><h2>Provider profile</h2></div><button className="icon-button" onClick={close}><X size={18} /></button></header><div className="modal-scroll"><div className="provider-profile-head"><ProviderAvatar provider={provider} /><div><h3>{provider.name}</h3><span>{provider.email}</span></div><StatusBadge status={provider.status} /></div>
        {provider.status === 'rejected' && provider.rejectionRemark && <div className="notice notice-rejected modal-remark"><CircleHelp size={17} /><div><strong>Previous review note</strong><p>{provider.rejectionRemark}</p></div></div>}
        <div className="detail-grid"><Detail label="Phone number" value={provider.phone || 'Not provided'} /><Detail label="Service area" value={provider.location || 'Not provided'} /><Detail label="Experience" value={`${provider.experience || 0} years`} /><Detail label="Applied" value={formatDate(provider.createdAt)} /></div>
        <div className="modal-section"><span className="card-label">ABOUT THE PROVIDER</span><p className="provider-bio">{provider.bio || 'No introduction added.'}</p></div><div className="modal-section"><span className="card-label">SERVICES</span><div className="tag-list">{provider.serviceCategories?.length ? provider.serviceCategories.map((category) => <span key={category}>{category}</span>) : <small>None added</small>}</div></div><div className="modal-section"><span className="card-label">SKILLS & EXPERIENCE</span><div className="tag-list">{provider.skills?.length ? provider.skills.map((skill) => <span key={skill}>{skill}</span>) : <small>None added</small>}</div></div>
        <div className="modal-section"><div className="doc-section-head"><span className="card-label">VERIFICATION DOCUMENTS</span><span>{provider.documents?.length || 0} files</span></div>{provider.documents?.length ? <div className="modal-doc-list">{provider.documents.map((doc) => <div key={doc._id}><span className="document-type"><FileText size={17} /></span><span><strong>{doc.label}</strong><small>{doc.originalName}</small></span><button className="icon-button" title="Download document" onClick={() => onDownload(provider, doc)}><ArrowDownToLine size={16} /></button></div>)}</div> : <div className="no-document">No verification documents submitted.</div>}</div>
      </div><footer className="modal-actions"><button className="button button-outline" onClick={close}>Close</button>{provider.status === 'pending' && <><button className="button button-reject" onClick={onReview}><XCircle size={15} /> Request changes</button><button className="button button-approve" onClick={onApprove}><BadgeCheck size={16} /> Approve profile</button></>}</footer></section></div>;
}

      function Detail({label, value}) { return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>; }

      function ReviewModal({review, onChange, onClose, onSubmit}) {
  return <div className="modal-backdrop review-backdrop"><section className="review-modal"><header className="modal-header"><div><div className="form-kicker">REVIEW DECISION</div><h2>Request profile updates</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></header><p>Share a clear note so the provider knows what to update before resubmitting.</p><label className="review-label">Note for the provider<textarea className="field" rows="5" maxLength="1000" value={review.remark} onChange={(event) => onChange({ ...review, remark: event.target.value })} placeholder="For example: Please upload a current trade license…" autoFocus /></label><div className="review-count">{review.remark.length}/1000</div><footer className="modal-actions"><button className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-reject" disabled={!review.remark.trim()} onClick={onSubmit}><XCircle size={15} /> Send back with note</button></footer></section></div>;
}
