import * as React from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-space-lg py-space-xl text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-primary">
        {icon}
      </span>
      <p className="text-headline-md text-on-surface">{title}</p>
      {description && (
        <p className="max-w-xs text-body-sm text-secondary">{description}</p>
      )}
      {action}
    </div>
  );
}
