import type { ReactNode } from 'react';
import { MrrExplorer } from './MrrExplorer';
import { MassWindow } from './MassWindow';
import { IsomerShare } from './IsomerShare';
import { SpectrumLab } from './SpectrumLab';
import { CorpusTabs } from './CorpusTabs';
import { PipelineMap } from './PipelineMap';
import { PipelineCompare } from './PipelineCompare';
import { RrfPlayground } from './RrfPlayground';
import { FeatureAnatomy } from './FeatureAnatomy';
import { StackTree } from './StackTree';
import { GlacierPanel } from './GlacierPanel';
import { RuntimeGantt } from './RuntimeGantt';
import { ResultsBars } from './ResultsBars';
import { ProgressArc } from './ProgressArc';
import { PrecursorFix } from './PrecursorFix';
import { TransformerViz } from './TransformerViz';
import { NoiseBand } from './NoiseBand';
import { PeakCleaner } from './PeakCleaner';
import { OutlineMap } from './OutlineMap';
import { OptimismTrap } from './OptimismTrap';

type Props = Record<string, unknown>;

export function VizRenderer({ name, props }: { name: string; props?: Props }): ReactNode {
  const p = (props ?? {}) as Props;
  switch (name) {
    case 'outline-map':
      return <OutlineMap parts={p.parts as never} />;
    case 'mrr-explorer':
      return <MrrExplorer samples={p.samples as number[]} />;
    case 'mass-window':
      return (
        <MassWindow
          ppm={p.ppm as number}
          precursorMz={p.precursorMz as number}
          adduct={p.adduct as string}
        />
      );
    case 'isomer-share':
      return <IsomerShare share={p.share as number} />;
    case 'spectrum-lab':
      return <SpectrumLab maxCuts={p.maxCuts as number} />;
    case 'corpus-tabs':
      return (
        <CorpusTabs
          enveda={p.enveda as never}
          publicLib={(p.public ?? p.publicLib) as never}
          overlapPct={p.overlapPct as number}
          libraries={p.libraries as number}
        />
      );
    case 'pipeline-map':
      return <PipelineMap stages={p.stages as never} />;
    case 'pipeline-compare':
      return <PipelineCompare pipelines={p.pipelines as never} />;
    case 'rrf-playground':
      return (
        <RrfPlayground
          k={p.k as number}
          wMain={p.wMain as number}
          wSecond={p.wSecond as number}
          main={p.main as string[]}
          second={p.second as string[]}
        />
      );
    case 'feature-anatomy':
      return <FeatureAnatomy groups={p.groups as never} />;
    case 'stack-tree':
      return (
        <StackTree
          stacks={p.stacks as number}
          modelsPerStack={p.modelsPerStack as never}
          rrfK={p.rrfK as number}
          keep={p.keep as number}
        />
      );
    case 'glacier-panel':
      return (
        <GlacierPanel
          threshold={p.threshold as number}
          margin={p.margin as number}
          candidates={p.candidates as number}
          molecules={p.molecules as number}
          seconds={p.seconds as number}
        />
      );
    case 'runtime-gantt':
      return <RuntimeGantt limitHours={p.limitHours as number} phases={p.phases as never} />;
    case 'results-bars':
      return (
        <ResultsBars
          unit={p.unit as string}
          max={p.max as number}
          categories={p.categories as string[]}
          series={p.series as never}
          reference={p.reference as never}
          highlight={p.highlight as number}
          note={p.note as string}
        />
      );
    case 'progress-arc':
      return <ProgressArc milestones={p.milestones as never} />;
    case 'precursor-fix':
      return (
        <PrecursorFix
          flaggedRows={p.flaggedRows as number}
          flaggedPct={p.flaggedPct as number}
          goodAt20ppmPct={p.goodAt20ppmPct as number}
          wrongPpm={p.wrongPpm as number}
          rightPpm={p.rightPpm as number}
        />
      );
    case 'transformer-viz':
      return (
        <TransformerViz
          params={p.params as number}
          queries={p.queries as number}
          rightFormula={p.rightFormula as number}
          unseen={p.unseen as number}
          correctUnseen={p.correctUnseen as number}
          loss={p.loss as number}
        />
      );
    case 'noise-band':
      return <NoiseBand pairs={p.pairs as never} rerun={p.rerun as never} />;
    case 'peak-cleaner':
      return (
        <PeakCleaner
          floorPct={p.floorPct as number}
          cap={p.cap as number}
          minSpacing={p.minSpacing as number}
        />
      );
    case 'optimism-trap':
      return (
        <OptimismTrap
          local={p.local as number}
          leaderboard={p.leaderboard as number}
          gains={p.gains as never}
        />
      );
    default:
      return <div className="viz-missing">Unknown viz: {name}</div>;
  }
}
