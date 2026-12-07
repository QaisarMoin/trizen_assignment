import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleCheck, LockKeyhole, Mail, MapPin, ShieldCheck, Sparkles, UserRound, Wrench } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Brand from '../components/Brand.jsx';
import { useSession, api, messageOf } from '../App.jsx';

const highlights = [
  { icon: ShieldCheck, title: 'A network built on trust', copy: 'Your skills deserve a platform that values quality and care.' },
  { icon: MapPin, title: 'Work on your terms', copy: 'Share what you do, where you work, and when you are ready.' },
  { icon: Sparkles, title: 'Grow at your own pace', copy: 'Create a profile that brings the right opportunities your way.' }
];

export default function AuthPage({ mode }) {
  const { user, signIn } = useSession();
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const isWelcome = mode === 'welcome';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/portal'} replace />;

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const path = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await api.post(path, form);
      signIn(data);
      toast.success(isRegister ? 'Your account is ready. Let’s build your profile.' : 'Welcome back.');
      navigate(data.user.role === 'admin' ? '/admin' : '/portal');
    } catch (error) { toast.error(messageOf(error)); }
    finally { setBusy(false); }
  };

  return <main className="auth-shell">
    <section className="auth-story">
      <div className="story-top"><Brand light /><span className="story-note">SERVICE PROVIDER NETWORK</span></div>
      <div className="story-content">
        <div className="eyebrow eyebrow-light"><span /> BUILT FOR THE PEOPLE WHO MAKE LIFE WORK</div>
        <h1>Your work<br />makes a <em>difference.</em></h1>
        <p className="story-lead">Bring your craft to a community that recognizes the care behind every detail.</p>
        <div className="story-points">{highlights.map(({ icon: Icon, title, copy }, index) => <div className="story-point" key={title}>
          <span className="point-icon"><Icon size={19} /></span><div><h3>{title}</h3><p>{copy}</p></div>{index === 0 && <Check className="point-check" size={17} />}
        </div>)}</div>
        <div className="story-quote"><div className="quote-avatars"><span>AM</span><span>JR</span><span>SK</span><b>+</b></div><p><strong>4,800+</strong> independent pros are building their next chapter.</p></div>
      </div>
      <div className="story-bottom"><span>© 2025 Gather Network</span><span>Made for good work <Sparkles size={13} /></span></div>
      <div className="story-orbit orbit-one"/><div className="story-orbit orbit-two"/>
    </section>
    <section className="auth-panel">
      <div className="auth-mobile-brand"><Brand /></div>
      {isWelcome ? <div className="auth-card welcome-card">
        <div className="welcome-badge"><Sparkles size={15} /> YOUR NEXT CHAPTER STARTS HERE</div>
        <h2>Good work deserves<br /><span>to be seen.</span></h2>
        <p className="auth-copy">Join a trusted network of independent service professionals. Make your profile, tell us what you do, and let opportunity find you.</p>
        <div className="welcome-checks"><span><CircleCheck size={17} /> Free to join</span><span><CircleCheck size={17} /> Profile reviewed by people</span></div>
        <Link className="button button-primary button-wide" to="/register">Create your provider profile <ArrowRight size={17} /></Link>
        <div className="auth-divider"><span>ALREADY PART OF GATHER?</span></div>
        <Link className="button button-outline button-wide" to="/login">Sign in to your account <ArrowUpRight size={17} /></Link>
        <div className="welcome-foot"><LockKeyhole size={14} /> Your information is kept private and secure.</div>
      </div> : <div className="auth-card">
        <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to Gather</Link>
        <div className="form-kicker">{isRegister ? 'LET’S GET STARTED' : 'GOOD TO HAVE YOU BACK'}</div>
        <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p className="auth-copy">{isRegister ? 'Start with the basics. You can complete your provider profile next.' : 'Sign in to continue building your provider profile.'}</p>
        <form className="auth-form" onSubmit={submit}>
          {isRegister && <label>Your name<div className="input-wrap"><UserRound size={17} /><input name="name" value={form.name} onChange={change} placeholder="e.g. Alex Morgan" required minLength="2" autoComplete="name" /></div></label>}
          <label>Email address<div className="input-wrap"><Mail size={17} /><input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required autoComplete="email" /></div></label>
          <label>Password<div className="input-wrap"><LockKeyhole size={17} /><input name="password" type="password" value={form.password} onChange={change} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} minLength={isRegister ? 8 : undefined} required autoComplete={isRegister ? 'new-password' : 'current-password'} /></div></label>
          <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
        </form>
        <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Gather?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
        <div className="welcome-foot"><LockKeyhole size={14} /> Your information is kept private and secure.</div>
      </div>}
      <div className="auth-footer">By continuing, you agree to Gather’s <a href="#terms">Terms of service</a> and <a href="#privacy">Privacy policy</a>.</div>
    </section>
  </main>;
}
