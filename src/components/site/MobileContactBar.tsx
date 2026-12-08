import Link from "next/link";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { getClinic } from "@/lib/data/public";
import { telHref, whatsappHref } from "@/lib/links";

/** Fixed contact bar for phones — call, WhatsApp and enquiry always one tap away. */
export async function MobileContactBar() {
  const clinic = await getClinic();
  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[0.72rem] font-semibold tracking-wide";
  return (
    <nav
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-forest-800 bg-forest-950/95 pb-[env(safe-area-inset-bottom)] text-ivory backdrop-blur lg:hidden"
    >
      <div className="flex divide-x divide-ivory/10">
        <a href={telHref(clinic)} className={item}><Phone className="size-[18px]" aria-hidden />Call</a>
        <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className={item}>
          <MessageCircle className="size-[18px]" aria-hidden />WhatsApp
        </a>
        <Link href="/book-appointment" className={`${item} bg-bronze-500 text-forest-950`}>
          <CalendarCheck className="size-[18px]" aria-hidden />Enquire
        </Link>
      </div>
    </nav>
  );
}
