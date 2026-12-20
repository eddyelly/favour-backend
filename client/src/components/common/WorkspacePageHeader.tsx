import type { ReactNode } from 'react';

/** Student-register page heading, with optional feature-owned actions. */
export function WorkspacePageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="workspace-page-header workspace-page-header-shared"><div><h2 className="workspace-page-title">{title}</h2>{description && <p className="workspace-page-description">{description}</p>}</div>{actions && <div className="workspace-page-actions">{actions}</div>}</header>;
}
