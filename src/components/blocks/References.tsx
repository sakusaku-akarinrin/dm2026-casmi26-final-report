interface Ref {
  id: number;
  text: string;
}

export function References({ items }: { items: Ref[] }) {
  return (
    <ol className="references">
      {items.map((r) => (
        <li key={r.id} className="reference-item">
          <span className="reference-id">[{r.id}]</span>
          <span className="reference-text">{r.text}</span>
        </li>
      ))}
    </ol>
  );
}
