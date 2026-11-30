interface SiteFooterProps {
  totalKitCount: number;
  onOpenNote: () => void;
  onOpenKitBag: () => void;
}

export function SiteFooter({ totalKitCount, onOpenNote, onOpenKitBag }: SiteFooterProps) {
  return (
    <footer className="border-t border-[#E4E4E0] bg-[#F7F7F5] py-8">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5B626A]">
        <div>
          Arc&apos;teryx Field Desk · External APIs: Open-Meteo, Wikipedia REST, Frankfurter ECB
        </div>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={onOpenNote}
            className="font-medium text-[#14181C] hover:text-[#1E40AF] hover:underline underline-offset-4 cursor-pointer"
          >
            Architecture &amp; Engineering Note
          </button>
          <button
            type="button"
            onClick={onOpenKitBag}
            className="hover:text-[#14181C] hover:underline underline-offset-4 cursor-pointer"
          >
            Kit Bag ({totalKitCount})
          </button>
        </div>
      </div>
    </footer>
  );
}
