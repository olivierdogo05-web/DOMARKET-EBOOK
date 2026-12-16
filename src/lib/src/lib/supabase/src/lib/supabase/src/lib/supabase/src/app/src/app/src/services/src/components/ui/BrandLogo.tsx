import Link from 'next/link';

interface BrandLogoProps {
  storeName?: string;
  logoUrl?: string | null;
}

export function BrandLogo({
  storeName = 'DOMARKET EBOOKS',
  logoUrl,
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 text-[#0F2537] focus:outline-none group"
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={storeName}
          className="h-9 w-auto rounded-lg object-contain"
        />
      ) : (
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2537] text-xs font-extrabold tracking-tight text-white transition-transform group-hover:scale-[1.02]">
          DM<span className="text-[#EA580C]">•</span>EB
        </span>
      )}
      <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F2537]">
        {storeName}
      </span>
    </Link>
  );
}
