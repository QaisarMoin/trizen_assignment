import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowDownToLine, ArrowRight, BadgeCheck, BriefcaseBusiness, Camera, Check, ChevronRight, CircleHelp, Clock3, FileCheck2, FileText, House, LogOut, MapPin, Menu, Plus, ShieldCheck, Sparkles, Trash2, UploadCloud, UserRound, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Brand from '../components/Brand.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useSession, api, messageOf } from '../App.jsx';

const categories = ['Home cleaning', 'Plumbing', 'Electrical', 'Beauty & wellness', 'Moving & delivery', 'Handyman', 'Tutoring', 'Pet care', 'Other'];

function Nav({ user, signOut, open, setOpen }) {
  return <><div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <Brand /><div className="sidebar-section-label">WORKSPACE</div>
      <nav className="side-nav"><NavLink to="/portal" end><House size={17} />Overview</NavLink><NavLink to="/portal/profile"><UserRound size={17} />My profile</NavLink><NavLink to="/portal/documents"><FileText size={17} />Documents<span className="nav-count">{user.documents?.length || 0}</span></NavLink></nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={16} /></span><strong>Need a hand?</strong><p>Our team is happy to help you get started.</p><a href="mailto:support@gather.example">Get in touch <ArrowRight size={13} /></a></div>
        <button className="user-switch" onClick={signOut}><span className="avatar avatar-user">{initials(user.name)}</span><span className="user-switch-copy"><strong>{user.name}</strong><small>Service provider</small></span><LogOut size={16} /></button>
      </div>
    </aside>
  </>;
}

const initials = (name = '') => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'SP';

export default function ProviderDashboard() {
  const { user: sessionUser, updateUser, signOut } = useSession();
  const [user, setUser] = useState(sessionUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const location = useLocation();
  const [tab, setTab] = useState(location.pathname.split('/')[2] || 'overview');
  const navigate = useNavigate();
  useEffect(() => { setTab(location.pathname.split('/')[2] || 'overview'); }, [location.pathname]);
  useEffect(() => { api.get('/provider/profile').then(({ data }) => setUser(data.user)).catch((error) => toast.error(messageOf(error))); }, []);
  useEffect(() => { if (user?._id) updateUser(user); }, [user]);

  const completion = useMemo(() => {
    if (!user) return 0;
    const checks = [user.name, user.phone, user.bio, user.serviceCategories?.length, user.skills?.length, user.location, user.documents?.length, user.profilePhoto].filter(Boolean).length;
    return Math.round(checks / 8 * 100);
  }, [user]);

  const saveProfile = async (event) => {
    event.preventDefault(); setSaving(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.experience = Number(payload.experience || 0);
    payload.skills = payload.skills.split(',').map((item) => item.trim()).filter(Boolean);
    payload.serviceCategories = categories.filter((category) => form.getAll('serviceCategories').includes(category));
    try {
      const { data } = await api.patch('/provider/profile', payload);
      setUser(data.user); toast.success('Your profile has been saved.');
    } catch (error) { toast.error(messageOf(error)); }
    finally { setSaving(false); }
  };

  const uploadDocs = async (event) => {
    const files = [...event.target.files];
    if (!files.length) return;
    setUploading(true);
    const body = new FormData();
    files.forEach((file) => { body.append('files', file); body.append('labels', file.name.replace(/\.[^.]+$/, '')); });
    try { const { data } = await api.post('/provider/documents', body); setUser(data.user); toast.success(`${files.length} document${files.length > 1 ? 's' : ''} uploaded.`); }
    catch (error) { toast.error(messageOf(error)); }
    finally { setUploading(false); event.target.value = ''; }
  };

  const uploadPhoto = async (event) => {
    const photo = event.target.files[0]; if (!photo) return;
    const body = new FormData(); body.append('photo', photo); setUploading(true);
    try { const { data } = await api.post('/provider/photo', body); setUser(data.user); toast.success('Profile photo updated.'); }
    catch (error) { toast.error(messageOf(error)); }
    finally { setUploading(false); event.target.value = ''; }
  };

  const submitApplication = async () => {
    try { const { data } = await api.post('/provider/submit'); setUser(data.user); toast.success(data.message); navigate('/portal'); }
    catch (error) { toast.error(messageOf(error)); }
  };

  const removeDocument = async (id) => {
    try { const { data } = await api.delete(`/provider/documents/${id}`); setUser(data.user); toast.success('Document removed.'); }
    catch (error) { toast.error(messageOf(error)); }
  };

  const downloadDocument = async (id, name) => {
    try {
      const { data } = await api.get(`/provider/documents/${id}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(data); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
    } catch (error) { toast.error(messageOf(error)); }
  };

  const canEdit = user.status !== 'approved';
  return <div className="app-frame"><Nav user={user} signOut={signOut} open={menuOpen} setOpen={setMenuOpen} />
    <main className="main-area"><header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={19} /></button><div className="breadcrumb">Provider portal <ChevronRight size={14} /> <span>{tab === 'overview' ? 'Overview' : tab === 'profile' ? 'My profile' : 'Documents'}</span></div><div className="topbar-right"><span className="secure-label"><ShieldCheck size={15} /> Your profile is private</span><span className="avatar avatar-small">{initials(user.name)}</span></div></header>
      <div className="page-wrap">
        {tab === 'profile' ? <ProfilePage user={user} categories={categories} saving={saving} canEdit={canEdit} onSave={saveProfile} onUploadPhoto={uploadPhoto} />
          : tab === 'documents' ? <DocumentsPage user={user} uploading={uploading} canEdit={canEdit} onUpload={uploadDocs} onRemove={removeDocument} onDownload={downloadDocument} />
            : <OverviewPage user={user} completion={completion} canEdit={canEdit} onSubmit={submitApplication} onEdit={() => navigate('/portal/profile')} onDocs={() => navigate('/portal/documents')} />}
      </div>
    </main>
  </div>;
}

function PageTitle({ eyebrow, title, copy, action }) {
  return <div className="page-title-row"><div><div className="form-kicker">{eyebrow}</div><h1>{title}</h1><p>{copy}</p></div>{action}</div>;
}

function OverviewPage({ user, completion, canEdit, onSubmit, onEdit, onDocs }) {
  const todo = [
    { done: Boolean(user.phone && user.bio), title: 'Tell us about your work', text: 'Add a phone number and a short introduction.', action: 'Complete profile', click: onEdit, icon: UserRound },
    { done: Boolean(user.serviceCategories?.length && user.skills?.length && user.location), title: 'Add your services and area', text: 'Help clients understand what you offer.', action: 'Add details', click: onEdit, icon: BriefcaseBusiness },
    { done: Boolean(user.documents?.length), title: 'Upload verification documents', text: 'Add a document so our team can verify your application.', action: 'Add documents', click: onDocs, icon: FileText }
  ];
  const allDone = todo.every((item) => item.done);
  return <>
    <PageTitle eyebrow="YOUR WORKSPACE" title={`Good ${timeOfDay()}, ${user.name.split(' ')[0]}.`} copy="Here’s where things stand with your provider profile." action={<StatusBadge status={user.status} />} />
    {user.status === 'rejected' && <div className="notice notice-rejected"><div className="notice-icon"><CircleHelp size={19} /></div><div><strong>A little more detail will help us move forward.</strong><p>{user.rejectionRemark || 'Please review and update your profile before resubmitting.'}</p></div><button className="text-button" onClick={onEdit}>Update profile <ArrowRight size={15} /></button></div>}
    {user.status === 'approved' && <div className="notice notice-approved"><div className="notice-icon"><BadgeCheck size={19} /></div><div><strong>You’re in — welcome to the network!</strong><p>Your provider profile has been approved.</p></div></div>}
    <section className="overview-grid"><div className="card completion-card"><div className="card-topline"><div><span className="card-label">PROFILE STRENGTH</span><h2>Make a great first impression</h2></div><div className="progress-ring" style={{ '--progress': `${completion}%` }}><span>{completion}<small>%</small></span></div></div>
      <p className="muted-copy">A complete profile helps our team review your application and connect you with the right opportunities.</p><div className="progress-track"><span style={{ width: `${completion}%` }} /></div><div className="progress-meta"><span>{completion}% complete</span><button className="text-button" onClick={onEdit}>Edit profile <ArrowRight size={14} /></button></div>
      </div><div className="card status-card"><span className="card-label">APPLICATION STATUS</span><div className={`status-illustration status-art-${user.status}`}><div className="art-orbit"><Clock3 size={27} /></div><span className="art-dot dot-a"/><span className="art-dot dot-b"/><span className="art-dot dot-c"/></div><h3>{user.status === 'approved' ? 'You’re approved!' : user.status === 'pending' ? 'We’re reviewing your profile' : user.status === 'rejected' ? 'Some updates needed' : 'Your profile is in progress'}</h3><p>{user.status === 'approved' ? 'Your profile is ready to represent your work.' : user.status === 'pending' ? 'We’ll take a careful look and update you here.' : user.status === 'rejected' ? 'Update the details below and send them back.' : 'Complete the steps below when you’re ready.'}</p><StatusBadge status={user.status} /></div></section>
    <section className="section-block"><div className="section-heading"><div><span className="card-label">YOUR NEXT STEPS</span><h2>Build your profile</h2></div><span className="step-counter">{todo.filter((step) => step.done).length} of 3 complete</span></div>
      <div className="checklist">{todo.map(({ done, title, text, action, click, icon: Icon }, index) => <div className={`checklist-row ${done ? 'is-done' : ''}`} key={title}><span className="step-check">{done ? <Check size={15} /> : <Icon size={16} />}</span><div className="checklist-copy"><strong>{title}</strong><p>{text}</p></div><span className="step-number">0{index + 1}</span><button className="text-button" onClick={click}>{done ? 'Review' : action}<ArrowRight size={14} /></button></div>)}</div>
    </section>
    {canEdit && user.status !== 'pending' && <div className="submit-strip"><div className="submit-mark"><Sparkles size={18} /></div><div><strong>{allDone ? 'Ready for us to take a look?' : 'A few details are still missing'}</strong><p>{allDone ? 'Submit your profile to begin the verification process.' : 'Complete the steps above to unlock your application review.'}</p></div><button className="button button-primary" disabled={!allDone} onClick={onSubmit}>Submit for review <ArrowRight size={16} /></button></div>}
    {user.status === 'pending' && <div className="submit-strip"><div className="submit-mark"><Clock3 size={18} /></div><div><strong>Your application is in the review queue</strong><p>You can still edit your profile while it awaits approval.</p></div><button className="button button-outline" onClick={onEdit}>Review profile <ArrowRight size={16} /></button></div>}
    <div className="overview-footnote"><ShieldCheck size={15} /> Gather only shares your profile after you have been approved.</div>
  </>;
}

const timeOfDay = () => { const hour = new Date().getHours(); return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'; };

function ProfilePage({ user, categories: serviceCategories, saving, canEdit, onSave, onUploadPhoto }) {
  const [photoUrl, setPhotoUrl] = useState('');
  useEffect(() => {
    let activeUrl = '';
    if (user.profilePhoto) api.get('/provider/photo', { responseType: 'blob' }).then(({ data }) => {
      activeUrl = URL.createObjectURL(data);
      setPhotoUrl(activeUrl);
    }).catch(() => setPhotoUrl(''));
    return () => { if (activeUrl) URL.revokeObjectURL(activeUrl); };
  }, [user.profilePhoto]);
  return <><PageTitle eyebrow="YOUR PROFILE" title="Tell us about your work" copy="A few details help us understand the services you offer." action={<StatusBadge status={user.status} />} />
    {!canEdit && <div className="notice notice-approved"><BadgeCheck size={19} /><div><strong>Your profile is approved.</strong><p>Profile changes are locked after approval.</p></div></div>}
    <form onSubmit={onSave} className="form-layout"><section className="card form-card"><div className="form-section-heading"><span className="section-icon"><UserRound size={17} /></span><div><h2>About you</h2><p>The essentials that make your profile yours.</p></div></div>
      <div className="photo-row"><div className="photo-placeholder">{photoUrl ? <img src={photoUrl} alt="Your profile" /> : <span>{initials(user.name)}</span>}{canEdit && <label className="photo-upload"><Camera size={14} /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={onUploadPhoto} /></label>}</div><div><strong>Profile photo</strong><p>Choose a clear photo so clients know who they’ll be working with.</p><small>JPG, PNG or WEBP · up to 5 MB</small></div></div>
      <div className="form-grid"><label>Full name<input className="field" name="name" defaultValue={user.name} required minLength="2" maxLength="80" disabled={!canEdit} /></label><label>Email address<input className="field" value={user.email} disabled /></label><label>Phone number<input className="field" name="phone" defaultValue={user.phone} placeholder="+1 (555) 000-0000" maxLength="25" disabled={!canEdit} /></label><label>Service location<input className="field" name="location" defaultValue={user.location} placeholder="City or neighborhood" maxLength="120" disabled={!canEdit} /></label><label className="field-span">A little about your work<textarea className="field" name="bio" defaultValue={user.bio} placeholder="Tell us what you do and what you care about…" rows="4" maxLength="600" disabled={!canEdit} /></label></div>
      <div className="form-section-heading form-section-spaced"><span className="section-icon"><BriefcaseBusiness size={17} /></span><div><h2>Services & experience</h2><p>Let us know what you’re great at.</p></div></div>
      <div className="category-grid">{serviceCategories.map((category) => <label className={`category-option ${user.serviceCategories?.includes(category) ? 'selected' : ''}`} key={category}><input type="checkbox" name="serviceCategories" value={category} defaultChecked={user.serviceCategories?.includes(category)} disabled={!canEdit} /><span className="custom-check"><Check size={12} /></span>{category}</label>)}</div>
      <div className="form-grid lower-grid"><label className="field-span">Skills <span className="label-hint">Separate each skill with a comma</span><input className="field" name="skills" defaultValue={(user.skills || []).join(', ')} placeholder="e.g. Deep cleaning, organizing" disabled={!canEdit} /></label><label>Years of experience<input className="field" name="experience" type="number" min="0" max="60" defaultValue={user.experience || 0} disabled={!canEdit} /></label></div>
      {canEdit && <div className="form-actions"><span><ShieldCheck size={14} /> Only our review team can see your application.</span><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'} <Check size={16} /></button></div>}
    </section></form>
  </>;
}

function DocumentsPage({ user, uploading, canEdit, onUpload, onRemove, onDownload }) {
  return <><PageTitle eyebrow="VERIFICATION" title="Your documents" copy="Add the documents our team needs to review your profile." action={<StatusBadge status={user.status} />} />
    <div className="documents-layout"><section className="card documents-card"><div className="form-section-heading"><span className="section-icon"><FileCheck2 size={17} /></span><div><h2>Verification documents</h2><p>Business licenses, certifications, or other proof of your experience.</p></div></div>
      {canEdit && <label className={`upload-dropzone ${uploading ? 'upload-busy' : ''}`}><input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" onChange={onUpload} disabled={uploading} /><span className="upload-icon"><UploadCloud size={21} /></span><strong>{uploading ? 'Uploading your files…' : 'Drop files here or browse'}</strong><span>PDF, JPG, PNG or WEBP · up to 5 MB each</span><small><Plus size={13} /> Add documents</small></label>}
      <div className="document-list">{user.documents?.length ? user.documents.map((doc) => <div className="document-row" key={doc._id}><span className="document-type"><FileText size={18} /></span><div className="document-copy"><strong>{doc.label}</strong><small>{doc.originalName} · added {new Date(doc.uploadedAt).toLocaleDateString()}</small></div><span className="doc-verified"><Check size={13} /> Uploaded</span><button className="icon-button" title="Download" onClick={() => onDownload(doc._id, doc.originalName)}><ArrowDownToLine size={16} /></button>{canEdit && <button className="icon-button danger-button" title="Remove" onClick={() => onRemove(doc._id)}><Trash2 size={15} /></button>}</div>) : <div className="empty-docs"><span><FileText size={21} /></span><strong>No documents yet</strong><p>Your uploads will appear here for your review.</p></div>}</div>
    </section><aside className="card privacy-card"><span className="privacy-mark"><ShieldCheck size={21} /></span><span className="card-label">YOUR PRIVACY MATTERS</span><h3>Only the review team sees your files.</h3><p>Documents are stored securely and used only to verify the details in your provider profile.</p><div className="privacy-seal"><LockIcon /> Encrypted & access controlled</div></aside></div>
  </>;
}

function LockIcon() { return <ShieldCheck size={14} />; }
