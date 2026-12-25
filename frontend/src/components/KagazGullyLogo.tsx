import Image from 'next/image';
import Link from 'next/link';

export function KagazGullyLogo() {
  return (
    <Link
      href="/"
      aria-label="Kagaz Gully Home"
      className="inline-flex items-center select-none transition-transform duration-200 hover:scale-[1.02]"
    >
      <Image
        src="/images/kagaz-gully-logo.png"
        alt="Kagaz Gully"
        width={130}
        height={58}
        priority
        className="h-11 w-auto object-contain sm:h-12"
      />
    </Link>
  );
}
