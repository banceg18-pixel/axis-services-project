import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Dense data table with hairline rows, horizontally scrollable on small screens. */
export function Table({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <div className="w-full overflow-x-auto border-[0.5px] border-line bg-white">
      <table className="w-full border-collapse text-left">
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={cn("type-caption-regular border-b-[0.5px] border-line bg-surface px-3 py-2.5 whitespace-nowrap text-subtle", className)}
      {...props}
    />
  );
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("type-body border-b-[0.5px] border-line px-3 py-2.5 align-middle text-ink", className)} {...props} />;
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="type-body px-3 py-8 text-center text-subtle">
        {children}
      </td>
    </tr>
  );
}
