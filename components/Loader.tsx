export default function Loader({ label = "Processing..." }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-white/90">
      <span className="animate-spin inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white"></span>
      <span>{label}</span>
    </div>
  );
}
