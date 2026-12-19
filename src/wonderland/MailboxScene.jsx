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
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { STATIONERY_THEMES, ENVELOPE_COLORS, STAMPS, STICKERS } from './enchantedGifts';
import {
  fetchMailboxInfo,
  submitFriendLetter,
  fetchPrivateLetters,
  toggleLetterFavorite,
  deletePrivateLetter,
} from './mailboxApi';
import { copyText } from '../utils/shareCodec';
import { soundEngine } from '../utils/soundEngine';

export function MailboxScene({ ownerName: initialOwner, onNext, showToast }) {
  const [tab, setTab] = useState('share'); // 'share' | 'write' | 'owner'
  const [serverInfo, setServerInfo] = useState({
    online: false,
    ownerName: initialOwner || 'Tharika',
    letterCount: null,
    ownerAuthConfigured: false,
  });

  // Public share state
  const publicUrl = `${window.location.origin}${window.location.pathname}?mailbox=open`;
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
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [delivered, setDelivered] = useState(false);

  // Private owner mailbox state
  const [ownerUser, setOwnerUser] = useState('owner');
  const [ownerPass, setOwnerPass] = useState('');
  const [ownerAuthed, setOwnerAuthed] = useState(false);
  const [ownerError, setOwnerError] = useState('');
  const [ownerLoading, setOwnerLoading] = useState(false);
  const [letters, setLetters] = useState([]);
  const [openLetter, setOpenLetter] = useState(null);

  useEffect(() => {
    fetchMailboxInfo()
      .then((info) => setServerInfo({ online: true, ...info }))
      .catch(() =>
        setServerInfo((prev) => ({ ...prev, online: false, letterCount: null }))
      );
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(publicUrl);
    if (ok) {
      setCopied(true);
      soundEngine.playSparkle();
      showToast?.('Wonderland invite link copied! 🎄');
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${serverInfo.ownerName}'s Christmas Wonderland`,
          text: `Enter ${serverInfo.ownerName}'s Christmas Wonderland and leave them a magical Christmas letter!`,
          url: publicUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopy();
    }
  };

  const handleSendFriendLetter = async (e) => {
    e.preventDefault();
    setSendError('');
    setDelivered(false);

    if (!senderName.trim() || !greeting.trim() || !message.trim()) {
      setSendError('Please fill in your name, Christmas greeting, and personal message.');
      return;
    }

    setSending(true);
    try {
      const res = await submitFriendLetter({
        senderName: senderName.trim(),
        greeting: greeting.trim(),
        message: message.trim(),
        memory: memory.trim(),
        wishForOwner: wishForOwner.trim(),
        stationery,
        envelopeColor,
        stamp,
        sticker,
        website: websiteHoneypot,
      });
      setDelivered(true);
      setServerInfo((prev) => ({ ...prev, online: true, letterCount: res.totalCount }));
      soundEngine.playStarPlaced();
      setSenderName('');
      setMessage('');
      setMemory('');
      setWishForOwner('');
    } catch (err) {
      // Honest failure message — never fakes success!
      setSendError(
        err.message ||
          'The mailbox backend is currently offline. Please start the Spring Boot + MySQL server to deliver persistent letters.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleOwnerLogin = async (e) => {
    e.preventDefault();
    setOwnerError('');
    setOwnerLoading(true);
    try {
      const data = await fetchPrivateLetters(ownerUser, ownerPass);
      setLetters(data);
      setOwnerAuthed(true);
      soundEngine.playChime([523, 659, 784], 0.06);
    } catch (err) {
      setOwnerError(err.message);
    } finally {
      setOwnerLoading(false);
    }
  };

  const handleToggleFav = async (letter) => {
    try {
      const updated = await toggleLetterFavorite(letter.id, ownerUser, ownerPass);
      setLetters((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      if (openLetter?.id === updated.id) setOpenLetter(updated);
      soundEngine.playSparkle();
    } catch (err) {
      showToast?.(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePrivateLetter(id, ownerUser, ownerPass);
      setLetters((prev) => prev.filter((l) => l.id !== id));
      if (openLetter?.id === id) setOpenLetter(null);
      setServerInfo((prev) => ({
        ...prev,
        letterCount: Math.max(0, (prev.letterCount || 1) - 1),
      }));
      showToast?.('Letter deleted from your mailbox.');
    } catch (err) {
      showToast?.(err.message);
    }
  };

  const activeStat = STATIONERY_THEMES.find((t) => t.id === stationery) || STATIONERY_THEMES[1];

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <h1 className="wl-title">Your Personal Christmas Mailbox</h1>
      <p className="wl-subtitle">
        Christmas is better when shared! ❤️ Invite friends to send persistent letters protected by Spring Security & MySQL.
      </p>

      <div className="mode-tabs">
        <button type="button" className={`mode-tab-btn ${tab === 'share' ? 'active' : ''}`} onClick={() => setTab('share')}>
          <Share2 size={15} /> Share Wonderland
        </button>
        <button type="button" className={`mode-tab-btn ${tab === 'write' ? 'active' : ''}`} onClick={() => setTab('write')}>
          <Send size={15} /> Write to {serverInfo.ownerName}
        </button>
        <button type="button" className={`mode-tab-btn ${tab === 'owner' ? 'active' : ''}`} onClick={() => setTab('owner')}>
          <Lock size={15} /> Owner Mailbox
        </button>
      </div>

      {/* Honest Server Connection Banner */}
      {!serverInfo.online && (
        <div className="wl-error-box" style={{ width: 'min(96vw, 1000px)', marginBottom: '1rem', display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Backend database not connected:</strong> Persistent mailbox submissions require the Spring Boot + MySQL backend (<code>mvn spring-boot:run</code> inside <code>backend/</code> with <code>DB_URL</code>, <code>DB_USERNAME</code>, <code>DB_PASSWORD</code>, and <code>OWNER_PASSWORD</code> env vars). Submissions will not be faked while offline.
          </div>
        </div>
      )}

      <div className="wl-mailbox-shell">
        {tab === 'share' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', color: '#ffe38a', marginBottom: '0.5rem' }}>
                Christmas is better when shared! ❤️
              </h2>
              <p style={{ fontSize: '0.92rem', color: '#e6effc', lineHeight: 1.55, marginBottom: '1rem' }}>
                Invite your friends to my Christmas Wonderland and let them leave you a little Christmas magic!
              </p>

              <div className="hud-pill" style={{ marginBottom: '1rem' }}>
                💌 Received Christmas Letters:{' '}
                <strong style={{ color: '#ffe38a' }}>
                  {serverInfo.online && serverInfo.letterCount !== null ? serverInfo.letterCount : 'Offline'}
                </strong>
              </div>

              <div className="share-link-box" style={{ marginBottom: '0.9rem' }}>
                <input className="share-link-input" readOnly value={publicUrl} aria-label="Public Wonderland link" />
                <button type="button" className="btn-magic" style={{ padding: '0.55rem 1rem' }} onClick={handleCopy}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn-festive" onClick={handleNativeShare}>
                  <Share2 size={16} /> Share My Christmas Wonderland
                </button>
                <button type="button" className="btn-ghost" onClick={onNext}>
                  Photo Moment <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ padding: 14, borderRadius: 18, background: '#fff', boxShadow: '0 14px 36px rgba(0,0,0,0.45)' }}>
                <QRCodeCanvas value={publicUrl} size={172} fgColor="#0b1636" />
              </div>
              <span style={{ fontSize: '0.78rem', color: '#fde68a' }}>Scan QR to visit & leave a letter!</span>
            </div>
          </div>
        )}

        {tab === 'write' && (
          delivered ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{ fontSize: '4rem', marginBottom: '0.6rem' }}>🧝‍♀️ 💌 📬</div>
              <h2 className="wl-title" style={{ fontSize: '1.9rem' }}>
                YOUR CHRISTMAS LETTER HAS BEEN DELIVERED! ❤️
              </h2>
              <p className="wl-subtitle">
                Saved securely in {serverInfo.ownerName}’s private North Pole mailbox database!
              </p>
              <button type="button" className="btn-magic" onClick={() => setDelivered(false)}>
                Write Another Letter
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.35rem', alignItems: 'start' }}>
              <form onSubmit={handleSendFriendLetter} style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.75rem', color: '#fde68a' }}>
                  You’ve entered {serverInfo.ownerName}’s Christmas Wonderland!
                </p>
                {/* Hidden spam honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  style={{ display: 'none' }}
                  aria-hidden="true"
                />
                <input className="share-link-input" style={{ color: '#fff' }} placeholder="Your name *" value={senderName} onChange={(e) => setSenderName(e.target.value)} maxLength={80} />
                <input className="share-link-input" style={{ color: '#fff' }} placeholder="Christmas greeting *" value={greeting} onChange={(e) => setGreeting(e.target.value)} maxLength={120} />
                <textarea className="share-link-input" style={{ color: '#fff', minHeight: 96 }} placeholder="Personal message *" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1200} />
                <input className="share-link-input" style={{ color: '#fff' }} placeholder="Favourite Christmas memory (optional)" value={memory} onChange={(e) => setMemory(e.target.value)} maxLength={300} />
                <input className="share-link-input" style={{ color: '#fff' }} placeholder="A wish for the owner (optional)" value={wishForOwner} onChange={(e) => setWishForOwner(e.target.value)} maxLength={200} />

                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {STATIONERY_THEMES.map((t) => (
                    <button key={t.id} type="button" className={`btn-ghost ${stationery === t.id ? 'active' : ''}`} style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => setStationery(t.id)}>{t.label}</button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {ENVELOPE_COLORS.map((env) => (
                    <button key={env.id} type="button" aria-label={env.label} onClick={() => setEnvelopeColor(env.id)} style={{ width: 24, height: 24, borderRadius: '50%', background: env.hex, border: envelopeColor === env.id ? '2px solid #f5c542' : '1px solid #999' }} />
                  ))}
                  {STAMPS.slice(0, 4).map((s) => (
                    <button key={s} type="button" className={`stamp-btn ${stamp === s ? 'active' : ''}`} style={{ width: 30, height: 30, fontSize: '0.88rem' }} onClick={() => setStamp(s)}>{s}</button>
                  ))}
                  {STICKERS.slice(0, 3).map((s) => (
                    <button key={s} type="button" className={`stamp-btn ${sticker === s ? 'active' : ''}`} style={{ width: 30, height: 30, fontSize: '0.88rem' }} onClick={() => setSticker(s)}>{s}</button>
                  ))}
                </div>

                {sendError && <div className="wl-error-box">{sendError}</div>}

                <button type="submit" className="btn-magic" disabled={sending}>
                  <Send size={16} />
                  <span>{sending ? 'Sending to Mailbox…' : 'SEND WITH CHRISTMAS MAGIC! ✨'}</span>
                </button>
              </form>

              {/* Live preview */}
              <div style={{ borderRadius: 20, padding: '1.4rem', background: activeStat.bg, border: `2px solid ${activeStat.border}`, color: activeStat.ink, minHeight: 280, position: 'relative' }}>
                <span style={{ position: 'absolute', top: 14, right: 14, fontSize: '1.6rem' }}>{stamp}</span>
                <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.85rem', fontWeight: 700 }}>{greeting}</div>
                <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.45rem', lineHeight: 1.4, margin: '0.6rem 0' }}>{message || 'Preview your letter here…'}</p>
                {memory && <p style={{ fontSize: '0.82rem', opacity: 0.85 }}>Memory: {memory}</p>}
                {wishForOwner && <p style={{ fontSize: '0.82rem', opacity: 0.85 }}>Wish: {wishForOwner}</p>}
                <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.5rem', marginTop: '0.8rem' }}>— {senderName || 'Your Friend'} {sticker}</div>
              </div>
            </div>
          )
        )}

        {tab === 'owner' && (
          !ownerAuthed ? (
            <form onSubmit={handleOwnerLogin} style={{ maxWidth: 400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.8rem', textAlign: 'center' }}>
              <div style={{ fontSize: '3rem' }}>🔐 📬</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: '#ffe38a' }}>
                Owner’s Private Post Office
              </h2>
              <p style={{ fontSize: '0.84rem', color: '#d8e6f8' }}>
                Protected by Spring Security. Enter your configured <code>OWNER_USERNAME</code> and <code>OWNER_PASSWORD</code>.
              </p>
              <input className="share-link-input" style={{ color: '#fff' }} placeholder="Owner Username" value={ownerUser} onChange={(e) => setOwnerUser(e.target.value)} />
              <input className="share-link-input" style={{ color: '#fff' }} type="password" placeholder="Owner Password" value={ownerPass} onChange={(e) => setOwnerPass(e.target.value)} />
              {ownerError && <div className="wl-error-box">{ownerError}</div>}
              <button type="submit" className="btn-magic" disabled={ownerLoading}>
                <Lock size={16} />
                <span>{ownerLoading ? 'Unlocking Mailbox…' : 'Unlock Private Mailbox'}</span>
              </button>
            </form>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
                <div style={{ color: '#ffe38a', fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
                  📬 {letters.length} Received Wishes
                </div>
                <button type="button" className="btn-ghost" onClick={() => { setOwnerAuthed(false); setOwnerPass(''); setLetters([]); }}>
                  <LogOut size={15} /> Lock Mailbox
                </button>
              </div>

              {letters.length === 0 ? (
                <p style={{ textAlign: 'center', padding: '2rem', color: '#d8e6f8' }}>No letters yet — share your Wonderland link to receive your first wish!</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.9rem' }}>
                  {letters.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setOpenLetter(l)}
                      style={{
                        textAlign: 'left',
                        padding: '1rem',
                        borderRadius: 16,
                        background: 'rgba(255, 248, 224, 0.12)',
                        border: l.favorite ? '2px solid #f5c542' : '1px solid rgba(255,255,255,0.2)',
                        color: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', marginBottom: 4 }}>
                        <span>{l.stamp} {l.sticker}</span>
                        {l.favorite && <Heart size={15} fill="#f472b6" color="#f472b6" />}
                      </div>
                      <div style={{ fontWeight: 700, color: '#ffe38a' }}>From {l.senderName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#dbe8ff' }}>{l.greeting}</div>
                      <div style={{ fontSize: '0.68rem', color: '#9eb6d6', marginTop: 6 }}>
                        {new Date(l.createdAt).toLocaleDateString()} • Tap to unfold
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* Owner Unfold Letter Modal */}
      <AnimatePresence>
        {openLetter && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpenLetter(null)}>
            <motion.div
              className="stationery-paper"
              style={{ width: 'min(92vw, 520px)', position: 'relative' }}
              initial={{ scaleY: 0.25, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              exit={{ scaleY: 0.25, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" onClick={() => setOpenLetter(null)} style={{ position: 'absolute', top: 14, right: 14, color: '#5c3314' }}><X size={20} /></button>
              <div style={{ fontSize: '1.5rem', marginBottom: 4 }}><MailOpen size={18} style={{ verticalAlign: 'middle' }} /> {openLetter.stamp} {openLetter.sticker}</div>
              <h3 className="stationery-greeting">{openLetter.greeting}</h3>
              <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.55rem', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{openLetter.message}</p>
              {openLetter.memory && <p style={{ fontSize: '0.88rem', marginTop: 10 }}><strong>Memory:</strong> {openLetter.memory}</p>}
              {openLetter.wishForOwner && <p style={{ fontSize: '0.88rem', marginTop: 4 }}><strong>Wish:</strong> {openLetter.wishForOwner}</p>}
              <div style={{ fontFamily: 'var(--font-hand)', fontSize: '1.55rem', marginTop: 14 }}>— {openLetter.senderName}</div>
              <div style={{ display: 'flex', gap: '0.6rem', marginTop: 16 }}>
                <button type="button" className="btn-ghost" style={{ color: '#5c3314', borderColor: '#c9972e' }} onClick={() => handleToggleFav(openLetter)}>
                  <Heart size={15} fill={openLetter.favorite ? '#e11d48' : 'none'} color="#e11d48" />
                  <span>{openLetter.favorite ? 'Favourited' : 'Save Favourite'}</span>
                </button>
                <button type="button" className="btn-festive" onClick={() => handleDelete(openLetter.id)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
