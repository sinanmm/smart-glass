export default function Loading() {
  return (
    <div className="py-32 flex flex-col items-center justify-center min-h-[60vh] bg-[#286497]">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-white/20" />
        <div className="absolute inset-0 rounded-full border-2 border-white border-t-transparent animate-spin" />
      </div>
      <span className="mt-4 text-xs font-semibold uppercase tracking-widest text-blue-200/80">
        Loading SG Smart Glass...
      </span>
    </div>
  );
}
