import type { ArtKey } from "./art";

/**
 * Patient guides: general, non-promotional information for people researching surgery.
 * They make no claims about outcomes, prices or the clinic's own results, and carry no
 * testimonials. Listed in the launch checklist for the clinic to review before going live.
 */
export type Guide = {
  slug: string;
  title: string;
  description: string;
  readingMinutes: number;
  updated: string;
  art: ArtKey;
  printable?: boolean;
  bodyMd: string;
};

export const guides: Guide[] = [
  {
    slug: "how-to-check-a-plastic-surgeons-qualifications",
    title: "How to check a plastic surgeon's qualifications in India",
    description:
      "What the letters after a surgeon's name mean, where to confirm their medical registration, and what else to ask before you agree to surgery.",
    readingMinutes: 5,
    updated: "2026-12-08",
    art: "tools",
    bodyMd: `Choosing who operates on you matters more than almost any other decision you make about surgery. In India you can check most of what matters yourself, for free, before your first consultation.

## 1. Confirm the medical registration

Every doctor practising in India must be registered with the National Medical Commission (NMC) or a State Medical Council. Ask the clinic for the surgeon's registration number and the council that issued it. You can then search the **Indian Medical Register** on the NMC website (nmc.org.in) by registration number, name, year or council. The registration number is the most reliable field, because many doctors share similar names. The central register is still being updated, so if you cannot find someone there, check the register of the State Medical Council that issued their number.

A registration confirms that someone is a qualified doctor. It does not by itself tell you that they are trained in plastic surgery, which is why the next step matters.

## 2. Understand the specialist qualifications

Plastic surgery is a super-speciality. After a basic medical degree (MBBS) and a postgraduate surgical degree (usually MS in General Surgery), surgeons train further for a specialist qualification. In India the recognised qualifications are:

- **MCh in Plastic and Reconstructive Surgery**, awarded by a university after three years of super-speciality training, or
- **DNB in Plastic Surgery**, awarded by the National Board of Examinations in Medical Sciences.

If a clinic describes someone as a "cosmetic surgeon" or "aesthetic expert", ask which of these qualifications they hold. Short certificate courses are not the same thing.

## 3. Ask where the operation will happen

Many procedures are performed in a hospital or a licensed day-care theatre rather than in the consulting room. Ask:

- Where will the surgery be done, and is that facility registered?
- Who gives the anaesthetic? For anything beyond local anaesthesia this should be a qualified anaesthetist.
- What happens if you need to stay overnight, or if there is a complication after you go home?

## 4. Watch for warning signs

Be cautious if you are offered any of these:

- A guaranteed result, or a promise that there are "no risks" or "no scars".
- A discount that expires unless you book quickly.
- A decision about surgery before anyone has examined you in person.
- Before-and-after photographs presented as the main reason to choose a surgeon.

Doctors in India are bound by the NMC's rules on professional conduct and advertising, which discourage exactly this kind of promotion.

## 5. Take your time

A good consultation leaves you with information, not pressure. It is reasonable to go home, think, ask more questions and get a second opinion before you decide.`,
  },
  {
    slug: "preparing-for-your-consultation",
    title: "Preparing for your first consultation: a checklist",
    description:
      "A printable checklist of what to bring, what to write down beforehand and what usually happens during a first consultation with a plastic surgeon.",
    readingMinutes: 4,
    updated: "2026-12-08",
    art: "marker",
    printable: true,
    bodyMd: `A first consultation is mostly a conversation. The surgeon needs to understand your health and what you hope to change; you need to understand your options. A little preparation makes the time far more useful.

## Bring with you

- [ ] A list of every medicine you take, including supplements, herbal remedies and contraceptives
- [ ] Any allergies, especially to medicines, latex or dressings
- [ ] Details of previous operations and anaesthetics, and how you recovered
- [ ] Recent test reports or scans you already have (bring them in person rather than sending them online)
- [ ] Your glasses, if you need them to read consent forms
- [ ] Someone you trust, if you would like a second pair of ears

## Write down before you go

- [ ] What you would like to change, in your own words
- [ ] Why now: what has made you look into this at this point
- [ ] Any dates that matter, such as work, travel or a family event
- [ ] Your questions (see our guide to questions to ask before surgery)

## What usually happens

1. **A conversation about your concerns and your medical history.** Be open about smoking, medical conditions and medicines; they affect safety and healing.
2. **An examination** of the area you are asking about.
3. **A discussion of the options.** This can include a different procedure from the one you had in mind, a non-surgical option, or advice not to have treatment.
4. **Risks, recovery and cost.** You should leave knowing what recovery involves, how much time off you may need and what the total cost includes.

## After the consultation

- [ ] Read any written information you were given
- [ ] Note new questions as they come to you
- [ ] Give yourself time to decide; you can ask for a second consultation before agreeing to anything`,
  },
  {
    slug: "questions-to-ask-before-cosmetic-surgery",
    title: "Questions to ask before cosmetic surgery",
    description:
      "Fourteen questions worth asking your surgeon, grouped by suitability, the operation itself, recovery and cost, so nothing important is left out.",
    readingMinutes: 4,
    updated: "2026-12-08",
    art: "sprout",
    bodyMd: `It is easy to forget a question in the moment. Take this list with you, tick off what was answered and ask about anything that wasn't.

## About suitability

1. Am I a suitable candidate for this procedure? Why, or why not?
2. Is there anything in my health, medicines or lifestyle that increases the risks?
3. What are the alternatives, including non-surgical options and doing nothing?

## About the operation

4. What exactly does the procedure involve, and how long does it take?
5. Where will it be performed, and what kind of anaesthesia will I have?
6. Who will be in the operating team?
7. Where will any scars be, and how are they likely to change over time?

## About recovery

8. What does a typical recovery look like, week by week?
9. When can I return to work, exercise, driving and travel?
10. What problems should make me contact the clinic straight away, and how do I reach someone out of hours?
11. How many follow-up appointments are planned?

## About outcomes and cost

12. What can this procedure realistically change, and what can it not?
13. What happens if I am unhappy with the result, or if a revision is needed?
14. What does the quoted cost include: surgeon, anaesthetist, theatre, hospital stay, garments, medicines and follow-up?

A surgeon should welcome these questions. Clear answers, including "this may not be right for you", are a good sign.`,
  },
];

export const guideBySlug = (slug: string) => guides.find((g) => g.slug === slug);
