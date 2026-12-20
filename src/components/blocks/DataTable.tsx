import { useMemo, useState } from 'react';

interface TableProps {
  columns: string[];
  rows: string[][];
  caption?: string;
  source?: string;
  highlightRows?: number[];
}

export function DataTable({ columns, rows, caption, source, highlightRows = [] }: TableProps) {
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [asc, setAsc] = useState(true);
  const [hover, setHover] = useState<number | null>(null);

  const order = useMemo(() => {
    const idx = rows.map((_, i) => i);
    if (sortCol === null) return idx;
    const num = (v: string) => {
      const m = v.replace(/[^0-9.\-]/g, '');
      const n = Number.parseFloat(m);
      return Number.isFinite(n) ? n : null;
    };
    return [...idx].sort((a, b) => {
      const va = rows[a][sortCol] ?? '';
      const vb = rows[b][sortCol] ?? '';
      const na = num(va);
      const nb = num(vb);
      let cmp: number;
      if (na !== null && nb !== null) cmp = na - nb;
      else cmp = va.localeCompare(vb);
      return asc ? cmp : -cmp;
    });
  }, [rows, sortCol, asc]);

  function toggleSort(i: number) {
    if (sortCol === i) setAsc((a) => !a);
    else {
      setSortCol(i);
      setAsc(true);
    }
  }

  return (
    <figure className="data-table-wrap">
      {caption && <figcaption className="table-caption">{caption}</figcaption>}
      <div className="data-table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={c} onClick={() => toggleSort(i)} className="sortable" title="Click to sort">
                  <span>{c}</span>
                  <span className="sort-mark">{sortCol === i ? (asc ? '↑' : '↓') : '↕'}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.map((ri) => {
              const isHi = highlightRows.includes(ri);
              return (
                <tr
                  key={ri}
                  className={`${isHi ? 'row-hi' : ''} ${hover === ri ? 'row-hover' : ''}`}
                  onMouseEnter={() => setHover(ri)}
                  onMouseLeave={() => setHover(null)}
                >
                  {rows[ri].map((cell, ci) => (
                    <td key={ci} className={ci === 0 ? 'cell-label' : 'cell-value'}>
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {source && <div className="table-source">{source}</div>}
    </figure>
  );
}
