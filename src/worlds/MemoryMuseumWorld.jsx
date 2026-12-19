import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Gift, TreePine, Snowflake, Sparkles } from 'lucide-react';
import { LetterPage } from '../pages/LetterPage';
import { GiftsPage } from '../pages/GiftsPage';
import { TreePage } from '../pages/TreePage';
import { SnowGlobePage } from '../pages/SnowGlobePage';

export function MemoryMuseumWorld({
  showToast,
  incomingShare,
  onConsumeShare,
  webglSupported,
  reducedMotion,
}) {
  const [exhibit, setExhibit] = useState('letters');

  useEffect(() => {
    if (!incomingShare) return;
    if (incomingShare.type === 'gift') setExhibit('gifts');
    if (incomingShare.type === 'invite' || incomingShare.type === 'reply') setExhibit('letters');
  }, [incomingShare]);

  return (
    <div style={{ paddingTop: 72, paddingBottom: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
        <span className="world-eyebrow" style={{ color: '#fde68a', borderColor: 'rgba(245,197,66,0.45)', background: 'rgba(180,83,9,0.2)' }}>
          <Sparkles size={13} /> World 04 • Christmas Memory Museum
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '0 0.5rem' }}>
        <div className="mode-tabs" role="tablist" aria-label="Museum Exhibits">
          <button
            type="button"
            className={`mode-tab-btn ${exhibit === 'letters' ? 'active' : ''}`}
            onClick={() => setExhibit('letters')}
          >
            <Mail size={15} /> Letters & Sharing
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${exhibit === 'gifts' ? 'active' : ''}`}
            onClick={() => setExhibit('gifts')}
          >
            <Gift size={15} /> Gifts & Custom Wrap
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${exhibit === 'tree' ? 'active' : ''}`}
            onClick={() => setExhibit('tree')}
          >
            <TreePine size={15} /> 3D Tree Gallery
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${exhibit === 'globe' ? 'active' : ''}`}
            onClick={() => setExhibit('globe')}
          >
            <Snowflake size={15} /> 3D Snow Globe
          </button>
        </div>
      </div>

      <motion.div key={exhibit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {exhibit === 'letters' && (
          <LetterPage
            showToast={showToast}
            incomingShare={incomingShare}
            onConsumeShare={onConsumeShare}
          />
        )}
        {exhibit === 'gifts' && (
          <GiftsPage
            showToast={showToast}
            incomingShare={incomingShare}
            onConsumeShare={onConsumeShare}
          />
        )}
        {exhibit === 'tree' && (
          <TreePage
            webglSupported={webglSupported}
            reducedMotion={reducedMotion}
            showToast={showToast}
          />
        )}
        {exhibit === 'globe' && (
          <SnowGlobePage
            webglSupported={webglSupported}
            reducedMotion={reducedMotion}
            showToast={showToast}
          />
        )}
      </motion.div>
    </div>
  );
}
