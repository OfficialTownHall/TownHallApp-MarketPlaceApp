// Breadcrumb bar shown directly below the subheader (subhero) on every
// marketplace subpage. The last item is the current page.
export type Crumb = { label: string; href?: string };

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumb-bar" aria-label="Breadcrumb">
      <div className="wrap">
        <ol className="breadcrumb-list">
          {items.map((item, i) => {
            const last = i === items.length - 1;
            return (
              <li key={`${item.label}-${i}`} className="breadcrumb-item">
                {i > 0 && (
                  <span className="breadcrumb-sep" aria-hidden="true">
                    ›
                  </span>
                )}
                {item.href && !last ? (
                  <a href={item.href}>{item.label}</a>
                ) : (
                  <span aria-current={last ? "page" : undefined}>{item.label}</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
