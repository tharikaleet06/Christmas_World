import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Share2,
  Copy,
  Check,
  Send,
  Lock,
  Heart,
  Trash2,
  MailOpen,
  X,
  AlertTriangle,
  LogOut,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { STATIONERY_THEMES, ENVELOPE_COLORS, STAMPS, STICKERS } from './enchantedGifts';
import {
  registerUser,
  loginUser,
  logoutUser,
  fetchPublicWonderland,
  sendPublicLetter,
  fetchPrivateMailbox,
  markMailboxLetterRead,
  toggleMailboxFavourite,
  deleteMailboxLetter,
} from './accountApi';
import { copyText } from '../utils/shareCodec';
import { soundEngine } from '../utils/soundEngine';

export function AccountMailboxSheet({ user, onUserChange, publicSlug, showToast, onClose }) {
  const [tab, setTab] = useState(publicSlug ? 'send' : user ? 'mailbox' : 'auth');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Mailbox state
  const [letters, setLetters] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [openLetter, setOpenLetter] = useState(null);
  const [mailboxError, setMailboxError] = useState('');

  // Public invite state
  const [publicInfo, setPublicInfo] = useState(null);
  const [publicError, setPublicError] = useState('');
  const [copied, setCopied] = useState(false);

  // Friend letter form
  const [senderName, setSenderName] = useState('');
  const [greeting, setGreeting] = useState('Merry Christmas! ✨');
  const [message, setMessage] = useState('');
  const [memory, setMemory] = useState('');
  const [wishForOwner, setWishForOwner] = useState('');
  const [stationery, setStationery] = useState(STATIONERY_THEMES[1].id);
  const [envelopeColor, setEnvelopeColor] = useState(ENVELOPE_COLORS[0].id);
  const [stamp, setStamp] = useState(STAMPS[0]);
  const [sticker, setSticker] = useState(STICKERS[0]);
  const [website, setWebsite] = useState(''); // honeypot
  const [sending, setSending] = useState(false);
  const [sentDone, setSentDone] = useState(false);
  const [sendError, setSendError] = useState('');

  const shareUrl = user?.shareSlug
    ? `${window.location.origin}/christmas/${user.shareSlug}`
    : '';

  useEffect(() => {
    if (publicSlug) {
      fetchPublicWonderland(publicSlug)
        .then(setPublicInfo)
        .catch((err) => setPublicError(err.message));
    }
  }, [publicSlug]);

  const loadPrivateData = async () => {
    if (!user) return;
    setMailboxError('');
    try {
      const mb = await fetchPrivateMailbox();
      setLetters(mb.letters || []);
      setUnreadCount(mb.unreadCount || 0);
    } catch (err) {
      setMailboxError(err.message);
    }
  };

  useEffect(() => {
    if (user && tab === 'mailbox') {
      loadPrivateData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, tab]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const authedUser =
        authMode === 'register'
          ? await registerUser({ name, email, password, confirmPassword })
          : await loginUser({ email, password });
      onUserChange(authedUser);
      setTab('mailbox');
      setPassword('');
      setConfirmPassword('');
      soundEngine.playChime([523, 659, 784], 0.06);
      showToast?.(`HO HO HO! Welcome, ${authedUser.name}! 🎄`);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    onUserChange(null);
    setLetters([]);
    setUnreadCount(0);
    setTab('auth');
    showToast?.('Signed out safely.');
  };

  const handleOpenLetter = async (letter) => {
    setOpenLetter(letter);
    if (!letter.read) {
      try {
        const updated = await markMailboxLetterRead(letter.id);
        setLetters((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // leave unread if request failed
      }
    }
  };

  const handleToggleFav = async (letter) => {
    try {
      const updated = await toggleMailboxFavourite(letter.id);
      setLetters((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      if (openLetter?.id === updated.id) setOpenLetter(updated);
      soundEngine.playSparkle();
    } catch (err) {
      showToast?.(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMailboxLetter(id);
      setLetters((prev) => prev.filter((l) => l.id !== id));
      if (openLetter?.id === id) setOpenLetter(null);
      showToast?.('Letter deleted.');
    } catch (err) {
      showToast?.(err.message);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    const ok = await copyText(shareUrl);
    if (ok) {
      setCopied(true);
      soundEngine.playSparkle();
      showToast?.('Your personal Christmas Wonderland link is copied! 🎄');
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleSendPublic = async (e) => {
    e.preventDefault();
    setSendError('');
    setSending(true);
    try {
      const res = await sendPublicLetter(publicSlug, {
        senderName,
        greeting,
        message,
        memory,
        wishForOwner,
        stationery,
        envelopeColor,
        stamp,
        sticker,
        website,
      });
      setSentDone(true);
      setPublicInfo((prev) => (prev ? { ...prev, letterCount: res.letterCount } : prev));
      soundEngine.playStarPlaced();
      setSenderName('');
      setMessage('');
      setMemory('');
      setWishForOwner('');
    } catch (err) {
      setSendError(err.message);
    } finally {
      setSending(false);
    }
  };

  const activeStat = STATIONERY_THEMES.find((t) => t.id === stationery) || STATIONERY_THEMES[1];

  return (
    <div className="wl-mailbox-shell" style={{ position: 'relative', margin: '0 auto' }}>
      {onClose && (
        <button
          type="button"
          className="wl-icon-orb"
          style={{ position: 'absolute', top: 14, right: 14, zIndex: 4 }}
          onClick={onClose}
          aria-label="Close mailbox"
        >
          <X size={18} />
        </button>
      )}

      <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
        <h2 className="wl-title" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>
          {publicSlug && publicInfo
            ? `${publicInfo.ownerName}’s Christmas Mailbox`
            : user
              ? `${user.name}’s Private Post Office`
              : 'Your Personal Christmas World'}
        </h2>
      </div>

      {/* Contextual Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.1rem' }}>
        <div className="mode-tabs">
          {publicSlug && (
            <button type="button" className={`mode-tab-btn ${tab === 'send' ? 'active' : ''}`} onClick={() => setTab('send')}>
              <Send size={14} /> Send Letter
            </button>
          )}
          {user ? (
            <>
              <button type="button" className={`mode-tab-btn ${tab === 'mailbox' ? 'active' : ''}`} onClick={() => setTab('mailbox')}>
                <Lock size={14} /> Private Mailbox {unreadCount > 0 && <span className="badge-count">{unreadCount}</span>}
              </button>
              <button type="button" className={`mode-tab-btn ${tab === 'share' ? 'active' : ''}`} onClick={() => setTab('share')}>
                <Share2 size={14} /> Share Link & QR
              </button>
            </>
          ) : (
            <button type="button" className={`mode-tab-btn ${tab === 'auth' ? 'active' : ''}`} onClick={() => setTab('auth')}>
              <LogIn size={14} /> Sign In / Create Account
            </button>
          )}
        </div>
      </div>

      {/* TAB: Public Write-Only Friend Letter */}
      {tab === 'send' && publicSlug && (
        publicError ? (
          <div className="wl-error-box"><AlertTriangle size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />{publicError}</div>
        ) : sentDone ? (
          <div style={{ textAlign: 'center', padding: '1.8rem' }}>
            <div style={{ fontSize: '3.6rem' }}>🧝‍♀️ 💌 📬</div>
            <h3 className="wl-title" style={{ fontSize: '1.8rem' }}>YOUR LETTER HAS ARRIVED! ❤️</h3>
            <p className="wl-subtitle">Delivered safely to {publicInfo?.ownerName || 'their'} private mailbox.</p>
            <button type="button" className="btn-magic" onClick={() => setSentDone(false)}>Write Another</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.2rem' }}>
            <form onSubmit={handleSendPublic} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} style={{ display: 'none' }} tabIndex={-1} aria-hidden="true" />
              <input className="share-link-input" style={{ color: '#fff' }} placeholder="Your name *" value={senderName} onChange={(e) => setSenderName(e.target.value)} maxLength={80} />
              <input className="share-link-input" style={{ color: '#fff' }} placeholder="Christmas greeting" value={greeting} onChange={(e) => setGreeting(e.target.value)} maxLength={120} />
              <textarea className="share-link-input" style={{ color: '#fff', minHeight: 92 }} placeholder="Personal message *" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1200} />
              <input className="share-link-input" style={{ color: '#fff' }} placeholder="Favourite memory (optional)" value={memory} onChange={(e) => setMemory(e.target.value)} maxLength={300} />
              <input className="share-link-input" style={{ color: '#fff' }} placeholder="Wish for owner (optional)" value={wishForOwner} onChange={(e) => setWishForOwner(e.target.value)} maxLength={200} />
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {STATIONERY_THEMES.map((t) => (
                  <button key={t.id} type="button" className={`btn-ghost ${stationery === t.id ? 'active' : ''}`} style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => setStationery(t.id)}>{t.label}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                {ENVELOPE_COLORS.map((c) => <button key={c.id} type="button" onClick={() => setEnvelopeColor(c.id)} style={{ width: 22, height: 22, borderRadius: '50%', background: c.hex, border: envelopeColor === c.id ? '2px solid #f5c542' : '1px solid #999' }} aria-label={c.label} />)}
                {STAMPS.slice(0, 4).map((s) => <button key={s} type="button" className={`stamp-btn ${stamp === s ? 'active' : ''}`} style={{ width: 28, height: 28, fontSize: '0.85rem' }} onClick={() => setStamp(s)}>{s}</button>)}
                {STICKERS.slice(0, 3).map((s) => <button key={s} type="button" className={`stamp-btn ${sticker === s ? 'active' : ''}`} style={{ width: 28, height: 28, fontSize: '0.85rem' }} onClick={() => setSticker(s)}>{s}</button>)}
              </div>
              {sendError && <div className="wl-error-box">{sendError}</div>}
              <button type="submit" className="btn-magic" disabled={sending}>
                <Send size={15} /> <span>{sending ? 'Sending…' : 'Send With Christmas Magic ✨'}</span>
              </button>
            </form>

            <div style={{ borderRadius: 20, padding: '1.35rem', background: activeStat.bg, border: `2px solid ${activeStat.border}`, color: activeStat.ink, minHeight: 240, position: 'relative' }}>
              <span style={{ position: 'absolute', top: 12, right: 12, fontSize: '1.5rem' }}>{stamp}</span>
              <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.8rem', fontWeight: 700 }}>{greeting}</div>
              <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.45rem', lineHeight: 1.4 }}>{message || 'Preview your letter…'}</p>
              <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.5rem', marginTop: 12 }}>— {senderName || 'Your Friend'} {sticker}</div>
            </div>
          </div>
        )
      )}

      {/* TAB: Register / Login */}
      {tab === 'auth' && !user && (
        <form onSubmit={handleAuthSubmit} style={{ maxWidth: 420, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: 4 }}>
            <button type="button" className={`btn-ghost ${authMode === 'login' ? 'active' : ''}`} onClick={() => setAuthMode('login')}><LogIn size={14} /> Log In</button>
            <button type="button" className={`btn-ghost ${authMode === 'register' ? 'active' : ''}`} onClick={() => setAuthMode('register')}><UserPlus size={14} /> Create Account</button>
          </div>
          {authMode === 'register' && (
            <input className="share-link-input" style={{ color: '#fff' }} placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
          )}
          <input className="share-link-input" style={{ color: '#fff' }} type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="share-link-input" style={{ color: '#fff' }} type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {authMode === 'register' && (
            <input className="share-link-input" style={{ color: '#fff' }} type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          )}
          {authError && <div className="wl-error-box">{authError}</div>}
          <button type="submit" className="btn-magic" disabled={authBusy}>
            {authBusy ? 'Please wait…' : authMode === 'register' ? 'Create My Christmas World ✨' : 'Enter My Mailbox 🔐'}
          </button>
        </form>
      )}

      {/* TAB: Private User Mailbox */}
      {tab === 'mailbox' && user && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: '0.9rem' }}>
            <span style={{ color: '#ffe38a', fontFamily: 'var(--font-serif)', fontSize: '1.18rem' }}>
              📬 {letters.length} Private Letters ({unreadCount} unread)
            </span>
            <button type="button" className="btn-ghost" onClick={handleLogout}><LogOut size={14} /> Log Out</button>
          </div>
          {mailboxError && <div className="wl-error-box" style={{ marginBottom: 10 }}>{mailboxError}</div>}
          {letters.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '1.6rem', color: '#d8e6f8' }}>No letters yet! Share your personal link to receive magical wishes from friends.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.85rem' }}>
              {letters.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleOpenLetter(l)}
                  style={{
                    textAlign: 'left',
                    padding: '0.95rem',
                    borderRadius: 16,
                    background: l.read ? 'rgba(255,255,255,0.06)' : 'rgba(245,197,66,0.18)',
                    border: l.favourite ? '2px solid #f5c542' : '1px solid rgba(255,255,255,0.2)',
                    color: '#fff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', marginBottom: 4 }}>
                    <span>{l.stamp} {l.sticker} {!l.read && '• NEW'}</span>
                    {l.favourite && <Heart size={14} fill="#f472b6" color="#f472b6" />}
                  </div>
                  <div style={{ fontWeight: 700, color: '#ffe38a' }}>From {l.senderName}</div>
                  <div style={{ fontSize: '0.78rem', color: '#dbe8ff' }}>{l.greeting}</div>
                  <div style={{ fontSize: '0.68rem', color: '#9eb6d6', marginTop: 4 }}>{new Date(l.createdAt).toLocaleDateString()}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Personal Share Link & QR */}
      {tab === 'share' && user && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.2rem', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#ffe38a', marginBottom: 8 }}>Share Your Christmas Wonderland</h3>
            <p style={{ fontSize: '0.88rem', color: '#dbe8ff', marginBottom: 12 }}>
              Friends can send letters straight to your private mailbox — they can never read existing messages!
            </p>
            <div className="share-link-box" style={{ marginBottom: 10 }}>
              <input className="share-link-input" readOnly value={shareUrl} />
              <button type="button" className="btn-magic" style={{ padding: '0.5rem 1rem' }} onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />} <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <button
              type="button"
              className="btn-festive"
              onClick={() => navigator.share ? navigator.share({ title: `${user.name}'s Christmas Wonderland`, url: shareUrl }).catch(() => {}) : handleCopy()}
            >
              <Share2 size={15} /> Native Share
            </button>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-block', padding: 12, borderRadius: 16, background: '#fff' }}>
              <QRCodeCanvas value={shareUrl} size={160} fgColor="#0b1636" />
            </div>
          </div>
        </div>
      )}

      {/* Letter unfold modal */}
      <AnimatePresence>
        {openLetter && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpenLetter(null)}>
            <motion.div className="stationery-paper" style={{ width: 'min(92vw, 500px)', position: 'relative' }} initial={{ scaleY: 0.25 }} animate={{ scaleY: 1 }} exit={{ scaleY: 0.25 }} onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => setOpenLetter(null)} style={{ position: 'absolute', top: 12, right: 12, color: '#5c3314' }}><X size={20} /></button>
              <div style={{ marginBottom: 4 }}><MailOpen size={17} style={{ verticalAlign: 'middle' }} /> {openLetter.stamp} {openLetter.sticker}</div>
              <h3 className="stationery-greeting">{openLetter.greeting}</h3>
              <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.55rem', whiteSpace: 'pre-wrap' }}>{openLetter.message}</p>
              {openLetter.memory && <p style={{ fontSize: '0.86rem', marginTop: 8 }}><strong>Memory:</strong> {openLetter.memory}</p>}
              {openLetter.wishForOwner && <p style={{ fontSize: '0.86rem', marginTop: 4 }}><strong>Wish:</strong> {openLetter.wishForOwner}</p>}
              <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.5rem', marginTop: 12 }}>— {openLetter.senderName}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="button" className="btn-ghost" style={{ color: '#5c3314', borderColor: '#c9972e' }} onClick={() => handleToggleFav(openLetter)}>
                  <Heart size={14} fill={openLetter.favourite ? '#e11d48' : 'none'} color="#e11d48" /> {openLetter.favourite ? 'Favourited' : 'Favourite'}
                </button>
                <button type="button" className="btn-festive" onClick={() => handleDelete(openLetter.id)}><Trash2 size={14} /> Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
