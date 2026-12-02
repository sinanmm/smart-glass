export default function Loading() {
  return (
    <div className="py-32 flex flex-col items-center justify-center min-h-[60vh] crystal-section-ice">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-[#A7D6C1]" />
        <div className="absolute inset-0 rounded-full border-2 border-[#2E8B6B] border-t-transparent animate-spin" />
      </div>
      <span className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#1B6B4F]">
        Loading SG Smart Glass...
      </span>
    </div>
  );
}
