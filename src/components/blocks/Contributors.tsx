interface Contributor {
  name: string;
  share: string;
  focus: string;
}

export function Contributors({ items }: { items: Contributor[] }) {
  return (
    <div className="contributors">
      {items.map((c) => (
        <div key={c.name} className="contributor-card">
          <div className="contributor-share">{c.share}</div>
          <div className="contributor-name">{c.name}</div>
          <div className="contributor-focus">{c.focus}</div>
        </div>
      ))}
    </div>
  );
}
