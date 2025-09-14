export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_50%)]">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin"></div>
        <div className="absolute inset-2 rounded-full bg-emerald-600"></div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
