import type { Field } from "@/lib/content";

/** 확정된 값만 보여 주고, 미확정(confirmed:false 또는 null)은 "확인 전" 자리표시자로만 노출한다. */
export function Fact({ field, children }: { field: Field | undefined; children?: (value: string) => React.ReactNode }) {
  if (!field || !field.confirmed || field.value === null) {
    return <span className="pending">확인 전</span>;
  }
  const text = field.tentative ? `${field.value}(예정)` : field.value;
  return <>{children ? children(text) : text}</>;
}

export function Pending({ text = "확인 전" }: { text?: string }) {
  return <span className="pending">{text}</span>;
}
