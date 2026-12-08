import Link from "next/link";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { getClinic } from "@/lib/data/public";
import { telHref, whatsappHref } from "@/lib/links";

/** Fixed contact bar for phones: call, WhatsApp and enquiry are always one tap away. */
export async function MobileContactBar() {
  const clinic = await getClinic();
  const item = "flex min-h-14 flex-1 items-center justify-center gap-2 text-[0.9375rem] font-semibold transition-colors active:bg-ink/5";
  return (
    <nav
      aria-label="Quick contact"
      data-mobile-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-porcelain/95 pb-[env(safe-area-inset-bottom)] text-ink backdrop-blur-md lg:hidden"
    >
      <div className="flex">
        <a href={telHref(clinic)} className={item}><Phone className="size-[18px] text-lagoon-deep" aria-hidden />Call</a>
        <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className={`${item} border-x border-line`}>
          <MessageCircle className="size-[18px] text-lagoon-deep" aria-hidden />WhatsApp
        </a>
        <Link href="/book-appointment" className={`${item} bg-ink text-porcelain active:bg-ink-2`}>
          <CalendarCheck className="size-[18px]" aria-hidden />Enquire
        </Link>
      </div>
    </nav>
  );
}
