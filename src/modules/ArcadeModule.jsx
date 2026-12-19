import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TreePine, Snowflake, Hammer, Code2 } from 'lucide-react';
import { TreePage } from '../pages/TreePage';
import { SnowGlobePage } from '../pages/SnowGlobePage';
import { CityBuilderWorld } from '../worlds/CityBuilderWorld';
import { CodeUniverseWorld } from '../worlds/CodeUniverseWorld';

export function ArcadeModule({ webglSupported, reducedMotion, showToast, playerId }) {
  const [game, setGame] = useState('tree');

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mod-header">
        <div>
          <h1 className="mod-title">North Pole Arcade</h1>
          <p className="mod-sub">Decorate 3D trees, shake snow globes, build snowy cities & explore holiday algorithms.</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
        <div className="mode-tabs" role="tablist" aria-label="Arcade games">
          <button type="button" className={`mode-tab-btn ${game === 'tree' ? 'active' : ''}`} onClick={() => setGame('tree')}>
            <TreePine size={15} /> 3D Tree Studio
          </button>
          <button type="button" className={`mode-tab-btn ${game === 'globe' ? 'active' : ''}`} onClick={() => setGame('globe')}>
            <Snowflake size={15} /> 3D Snow Globe
          </button>
          <button type="button" className={`mode-tab-btn ${game === 'city' ? 'active' : ''}`} onClick={() => setGame('city')}>
            <Hammer size={15} /> 3D City Builder
          </button>
          <button type="button" className={`mode-tab-btn ${game === 'code' ? 'active' : ''}`} onClick={() => setGame('code')}>
            <Code2 size={15} /> Code & Fractals
          </button>
        </div>
      </div>

      {game === 'tree' && (
        <TreePage webglSupported={webglSupported} reducedMotion={reducedMotion} showToast={showToast} />
      )}
      {game === 'globe' && (
        <SnowGlobePage webglSupported={webglSupported} reducedMotion={reducedMotion} showToast={showToast} />
      )}
      {game === 'city' && (
        <CityBuilderWorld webglSupported={webglSupported} playerId={playerId} showToast={showToast} />
      )}
      {game === 'code' && <CodeUniverseWorld />}
    </motion.section>
  );
}
