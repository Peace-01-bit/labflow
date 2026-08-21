import type {
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

export function Table({
  minWidth = "720px",
  children,
  className = "",
}: {
  minWidth?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="sticky top-0 z-10 bg-surface">
      <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
        {children}
      </tr>
    </thead>
  );
}

export function Th({
  children,
  className = "",
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={`px-3 py-3 font-medium sm:px-5 sm:py-3 ${className}`} {...props}>
      {children}
    </th>
  );
}

export function TRow({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={`border-b border-border/60 last:border-0 transition-colors hover:bg-surface-muted even:bg-surface-muted/50 ${className}`}
      {...props}
    >
      {children}
    </tr>
  );
}

export function Td({
  children,
  className = "",
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`px-3 py-3 sm:px-5 sm:py-3 ${className}`} {...props}>
      {children}
    </td>
  );
}

export function TableEmpty({
  colSpan,
  children,
}: {
  colSpan: number;
  children: ReactNode;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-8 text-center text-sm text-muted sm:px-5 sm:py-12">
        {children}
      </td>
    </tr>
  );
}
