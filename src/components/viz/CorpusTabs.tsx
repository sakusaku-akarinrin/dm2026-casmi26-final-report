import { useState } from 'react';
import { useInView } from '../../lib/hooks';

interface Corpus {
  spectra: number;
  molecules: number;
  medianPeaks: number;
}

export function CorpusTabs({
  enveda = { spectra: 1150000, molecules: 183000, medianPeaks: 138 },
  publicLib = { spectra: 1380000, molecules: 95000, medianPeaks: 20 },
  overlapPct = 1.4,
  libraries = 11,
}: {
  enveda?: Corpus;
  publicLib?: Corpus;
  overlapPct?: number;
  libraries?: number;
}) {
  const [tab, setTab] = useState<'spectra' | 'molecules' | 'medianPeaks'>('spectra');
  const { ref, inView } = useInView<HTMLDivElement>();

  const rows = [
    { key: 'spectra' as const, label: 'Spectra', enveda: enveda.spectra, public: publicLib.spectra, fmt: (n: number) => n.toLocaleString('en-US') },
    { key: 'molecules' as const, label: 'Molecules', enveda: enveda.molecules, public: publicLib.molecules, fmt: (n: number) => n.toLocaleString('en-US') },
    { key: 'medianPeaks' as const, label: 'Median peaks per spectrum', enveda: enveda.medianPeaks, public: publicLib.medianPeaks, fmt: (n: number) => String(n) },
  ];
  const row = rows.find((r) => r.key === tab)!;
  const max = Math.max(row.enveda, row.public);

  return (
    <div className="viz corpus-tabs" ref={ref}>
      <div className="ct-tabs">
        {rows.map((r) => (
          <button
            key={r.key}
            type="button"
            className={tab === r.key ? 'active' : ''}
            onClick={() => setTab(r.key)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="ct-bars">
        <div className="ct-row">
          <div className="ct-label">
            <b>Enveda-180</b>
            <span>one library, timsTOF, dense peaks</span>
          </div>
          <div className="ct-track">
            <div
              className="ct-bar enveda"
              style={{ width: inView ? `${(row.enveda / max) * 100}%` : '0%' }}
            />
          </div>
          <div className="ct-value">{row.fmt(row.enveda)}</div>
        </div>
        <div className="ct-row">
          <div className="ct-label">
            <b>Ten public libraries</b>
            <span>Orbitrap and QTOF, sparse peaks</span>
          </div>
          <div className="ct-track">
            <div
              className="ct-bar public"
              style={{ width: inView ? `${(row.public / max) * 100}%` : '0%' }}
            />
          </div>
          <div className="ct-value">{row.fmt(row.public)}</div>
        </div>
      </div>

      <div className="ct-foot">
        <div className="ct-stat">
          <b>{overlapPct}%</b>
          <span>of Enveda molecules also appear in the public libraries</span>
        </div>
        <div className="ct-stat">
          <b>{libraries}</b>
          <span>spectral libraries in the training file</span>
        </div>
        <div className="ct-stat">
          <b>2,539,608</b>
          <span>labelled spectra in total</span>
        </div>
      </div>
      <div className="viz-micro muted">
        The hidden test is natural products measured on Enveda platforms, so the Enveda row is the
        closer match. Source: Report, Section I.
      </div>
    </div>
  );
}
