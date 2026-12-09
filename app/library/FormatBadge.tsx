/** 자료 형식 표시 (XLSX, PPTX, 링크 …) */
export function FormatBadge({ format }: { format: string }) {
  const color: Record<string, string> = { XLSX: "#1d6f42", PDF: "#b3261e", PPTX: "#c4501b", HWP: "#1f5fa8", DOCX: "#2b579a", 링크: "#4a5a63" };
  return (
    <span className="inline-block rounded px-1.5 py-px text-[11px] font-bold text-white" style={{ background: color[format] ?? "#4a5a63" }}>
      {format}
    </span>
  );
}
