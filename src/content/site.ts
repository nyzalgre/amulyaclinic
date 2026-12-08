/**
 * Clinic settings, doctor profile, editable website copy and approval items — seed data.
 * Only facts supplied by the clinic brief or published on the clinic's own website are used.
 * Anything not yet confirmed is stored as unverified and never shown publicly.
 */
import type { OpeningHours, SocialLink, VerifiableItem } from "./types";

export const PRIVACY_NOTICE_VERSION = "2026-12-08-draft";

export const clinicSettings = {
  clinicName: "Amulya Clinic",
  tagline: "Plastic, reconstructive and aesthetic surgery in New Delhi",
  phoneDisplay: "+91 98101 64630",
  phoneE164: "+919810164630",
  whatsappNumber: "919810164630",
  whatsappGreeting: "Hello Amulya Clinic, I would like to enquire about a consultation.",
  email: "csobti@hotmail.com",
  addressLine1: "28/27, Block 28, East Patel Nagar",
  addressLine2: "",
  locality: "Patel Nagar",
  city: "New Delhi",
  state: "Delhi",
  postalCode: "110008",
  country: "India",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Amulya Clinic, 28/27, Block 28, East Patel Nagar, New Delhi, Delhi 110008"),
  openingHours: null as OpeningHours | null, // not confirmed by the clinic — never invented
  socialLinks: [
    { label: "Facebook", url: "https://www.facebook.com/amulyaclinic/" },
    { label: "Instagram", url: "https://www.instagram.com/amulyacosmeticsurgery/" },
  ] as SocialLink[],
  notificationEmails: ["csobti@hotmail.com"],
  enquiryRetentionDays: 365,
};

export type ClinicSettings = typeof clinicSettings;

export const doctorProfile = {
  fullName: "Dr. Charanjeev Sobti",
  displayTitle: "Lead Surgeon, Amulya Clinic",
  shortBio:
    "Dr. Charanjeev Sobti leads Amulya Clinic in East Patel Nagar, New Delhi, where he sees patients for plastic, reconstructive, cosmetic and aesthetic procedures.",
  longBioMd:
    "Dr. Charanjeev Sobti leads Amulya Clinic in East Patel Nagar, New Delhi. The clinic offers consultations for plastic, reconstructive, cosmetic and aesthetic procedures, from facial and body surgery to reconstructive work such as cleft lip and palate repair and AV fistula creation.\n\nEvery treatment at the clinic begins with a personal consultation with Dr. Sobti, who assesses whether a procedure is appropriate and explains the options, risks and recovery involved.",
  // From the previous website — awaiting confirmation (documents/registration) before publication.
  qualifications: [
    { label: "MBBS", detail: "University College of Medical Sciences, University of Delhi", verified: false },
    { label: "MS", detail: "", verified: false },
    { label: "MCh (Plastic Surgery)", detail: "Postgraduate Institute of Medical Education and Research (PGI), Chandigarh", verified: false },
    { label: "DNB (Plastic Surgery)", detail: "", verified: false },
  ] as VerifiableItem[],
  experienceStatement: "About 25 years of experience in reconstructive and cosmetic surgery",
  experienceVerified: false,
  memberships: [
    { label: "Indian Medical Association (IMA)", verified: false },
    { label: "Delhi Medical Association (DMA)", verified: false },
    { label: "Accredited surgeon, Smile Train", verified: false },
  ] as VerifiableItem[],
  affiliations: [
    { label: "Senior Consultant, Apollo Spectra", verified: false },
    { label: "Senior Consultant, Indian Spinal Injuries Centre, Vasant Kunj", verified: false },
  ] as VerifiableItem[],
  registrationNumber: null as string | null,
  registrationCouncil: null as string | null,
  registrationVerified: false,
};

export type DoctorProfile = typeof doctorProfile;

/** Editable copy blocks. Keys are stable; the admin "Website content" screen edits these. */
export const siteContent: Record<string, { label: string; value: unknown }> = {
  "home.hero": {
    label: "Homepage — hero",
    value: {
      eyebrow: "Amulya Clinic, East Patel Nagar",
      heading: "Plastic, cosmetic and reconstructive surgery in New Delhi",
      subheading:
        "Dr. Charanjeev Sobti sees patients at Amulya Clinic in East Patel Nagar. Every treatment begins with an in-person consultation, where he explains what a procedure involves, its risks and its recovery.",
      primaryCta: "Book a consultation",
      secondaryCta: "Explore treatments",
    },
  },
  "home.intro": {
    label: "Homepage — introduction",
    value: {
      heading: "A clinic built around the consultation",
      body: "Amulya Clinic offers plastic, reconstructive, cosmetic and aesthetic treatments from its clinic in East Patel Nagar, New Delhi. Whether you are exploring a cosmetic change or need reconstructive care, the first step is the same: a conversation with the surgeon about your concerns, your health and what is realistically achievable.",
    },
  },
  "home.process": {
    label: "Homepage — patient-care process",
    value: {
      heading: "From first enquiry to aftercare",
      steps: [
        { title: "Send an enquiry", body: "Use the form, call or WhatsApp. An enquiry is not an appointment — the clinic will contact you to arrange a time." },
        { title: "Consultation", body: "Meet Dr. Sobti in person to discuss your concerns, medical history and goals." },
        { title: "Assessment & plan", body: "If a procedure is suitable, you receive an individual plan covering what it involves, risks, costs and recovery." },
        { title: "Treatment & aftercare", body: "Treatment proceeds only with your informed consent, followed by planned follow-up." },
      ],
    },
  },
  "home.cta": {
    label: "Homepage — closing call to action",
    value: {
      heading: "Ask the clinic about a treatment",
      body: "Send an enquiry and the clinic will contact you to arrange a consultation. Please don't include medical records or photographs.",
    },
  },
  "about.body": {
    label: "About page — body",
    value: {
      heading: "About Amulya Clinic",
      lead: "Amulya Clinic is a plastic, reconstructive and aesthetic surgery clinic in East Patel Nagar, New Delhi, led by Dr. Charanjeev Sobti.",
      bodyMd:
        "The clinic sees patients for a broad range of procedures — facial surgery such as rhinoplasty and blepharoplasty, body contouring, breast and chest surgery, hair restoration, scar and mole treatment, and reconstructive surgery including cleft lip and palate repair and AV fistula creation for dialysis.\n\nOur approach is simple: every decision about treatment is made after a personal consultation, with a clear explanation of what a procedure involves, the risks, and what recovery looks like. Not everyone who enquires is advised to have surgery.\n\nPatient privacy matters to us. Online enquiries collect only the contact details needed to call you back — please don't send medical records or photographs through the website.",
    },
  },
  "faqs.general": {
    label: "FAQs page",
    value: [
      { q: "Is submitting the online form the same as booking an appointment?", a: "No. The form sends an enquiry. The clinic will contact you to arrange a consultation time; your appointment is confirmed only when the clinic confirms it with you directly." },
      { q: "How do I contact the clinic?", a: "Call or WhatsApp +91 98101 64630, email csobti@hotmail.com, or send an enquiry through the website." },
      { q: "Where is the clinic?", a: "28/27, Block 28, East Patel Nagar, Patel Nagar, New Delhi, Delhi 110008." },
      { q: "What are the clinic's timings?", a: "Please call the clinic to confirm current consultation timings." },
      { q: "Should I send my medical reports or photos through the website?", a: "Please don't. The website form is only for contact details and a short message. Any medical information will be discussed in person during your consultation." },
      { q: "How much does a procedure cost?", a: "Costs depend on the procedure and your individual plan, so they are discussed after your consultation." },
      { q: "Will I definitely be offered surgery?", a: "Not necessarily. Whether a procedure is suitable is decided only after an in-person assessment, and sometimes an alternative or no treatment is the right advice." },
      { q: "How is my personal information used?", a: "Your details are used only to respond to your enquiry. See the Privacy Policy for how long we keep them and how to request deletion." },
    ],
  },
  "legal.privacy": {
    label: "Privacy Policy",
    value: {
      title: "Privacy Policy",
      draft: true,
      bodyMd: `*Draft prepared for review by the clinic and its legal adviser before launch. Version ${PRIVACY_NOTICE_VERSION}.*

## Who we are
Amulya Clinic ("we", "us"), 28/27, Block 28, East Patel Nagar, Patel Nagar, New Delhi, Delhi 110008, is responsible for personal data collected through this website. Contact: csobti@hotmail.com, +91 98101 64630.

## What we collect
When you submit an appointment enquiry or contact form we collect: your name, mobile number, email address (optional on some forms), the treatment you are interested in, your preferred date and time of day, and any message you choose to write. We record that you acknowledged this notice and the time of submission.

We do **not** ask for medical records, diagnoses or photographs through this website. Please do not include them in your message.

We use a strictly necessary cookie only for staff sign-in to the clinic's private administration area. We do not use advertising cookies on this website.

When you arrive from a link that carries campaign information (for example a link in our Instagram profile or Google Business Profile), your browser keeps that campaign label, the website you came from and the first page you opened for the length of your visit. If you then send an enquiry, this is stored with it so we can see which channels people use to find us. It contains nothing you typed.

If the clinic turns on website statistics, we use either a cookieless statistics tool or, only if you agree in the banner, Google Analytics with advertising features switched off. You can change your choice at any time using "Cookie settings" in the footer. *(Clinic to name the tool chosen before launch.)*

## Why we use it
Only to respond to your enquiry and arrange a consultation, and to keep a record of the enquiry. We do not sell your data or use it for marketing without separate consent.

## Who can see it
Authorised clinic staff. The website is hosted by service providers who process data on our behalf (website hosting, database hosting and email delivery) under appropriate safeguards.

## How long we keep it
Enquiries that do not lead to treatment are deleted after a defined retention period (currently ${365} days after the enquiry is closed), unless we need to keep them longer to meet a legal obligation.

## Your rights
Subject to the Digital Personal Data Protection Act, 2023 and applicable rules, you may ask to access, correct or erase your personal data, withdraw consent, and nominate another person to exercise your rights. Contact us using the details above. If you are not satisfied with our response you may raise a grievance with us and, thereafter, with the Data Protection Board of India.

## Changes
We will update this notice when our practices change and show the version date above.`,
    },
  },
  "legal.terms": {
    label: "Terms and Conditions",
    value: {
      title: "Terms and Conditions",
      draft: true,
      bodyMd: `*Draft prepared for review by the clinic and its legal adviser before launch.*

## Use of this website
This website provides general information about Amulya Clinic and the treatments it offers. It does not provide medical advice and does not create a doctor–patient relationship.

## Enquiries are not appointments
Submitting a form sends an enquiry. An appointment exists only when the clinic confirms a date and time with you directly.

## Accuracy
We aim to keep information accurate and up to date, but treatments, availability and details may change. Please confirm details with the clinic.

## Intellectual property
The content, design and photographs on this website belong to Amulya Clinic or are used with permission and may not be reused without consent.

## Links
Links to third-party websites are provided for convenience; we are not responsible for their content.

## Governing law
These terms are governed by the laws of India, and the courts at New Delhi have jurisdiction.`,
    },
  },
  "legal.disclaimer": {
    label: "Medical Disclaimer",
    value: {
      title: "Medical Disclaimer",
      draft: true,
      bodyMd: `*Draft prepared for review by the clinic and its legal adviser before launch.*

The information on this website is general and educational. It is not medical advice, a diagnosis or a recommendation of any treatment for you.

Suitability for any procedure can be decided only after an in-person consultation and examination by a qualified doctor. All medical and surgical procedures carry risks, and individual results vary — no particular outcome can be guaranteed.

Do not delay seeking medical advice because of something you have read on this website. **In a medical emergency, call 112 or go to the nearest emergency department.**`,
    },
  },
};

/** Approval items: everything that needs a decision or confirmation from the clinic before launch. */
export const approvalItems: { area: string; title: string; detail: string }[] = [
  { area: "Doctor profile", title: "Confirm Dr. Sobti's qualifications", detail: "MBBS (UCMS, University of Delhi), MS, MCh (PGI Chandigarh), DNB Plastic Surgery — as stated on the old website. Mark each as verified in Doctor profile once confirmed." },
  { area: "Doctor profile", title: "Confirm years of experience", detail: "Old site states 'about 25 years' (home/about), 'over 30 years' (breast augmentation page) and '15 years' (homepage meta description). Provide the correct statement." },
  { area: "Doctor profile", title: "Add medical registration details", detail: "Registration number and council (e.g. Delhi Medical Council / NMC) are required by NMC guidance on public communication. Not published until provided and verified." },
  { area: "Doctor profile", title: "Confirm memberships and affiliations are current", detail: "IMA, DMA, Smile Train accreditation, Apollo Spectra and Indian Spinal Injuries Centre (Vasant Kunj). 'Medical Council of India' was removed — the MCI was replaced by the NMC in 2020." },
  { area: "Clinic", title: "Confirm consultation timings", detail: "Opening hours were not published on the old site. The website says 'please call to confirm timings' until hours are added in Clinic settings." },
  { area: "Clinic", title: "Supply real clinic photography", detail: "No genuine photographs of the clinic premises were found. The old 'background' operating-theatre image appears to be stock." },
  { area: "Clinic", title: "Provide a high-resolution or vector logo", detail: "Only a 240×71 px PNG exists on the old site." },
  { area: "Clinic", title: "Confirm social media accounts", detail: "Facebook (amulyaclinic) and Instagram (amulyacosmeticsurgery) were linked from the old site footer." },
  { area: "Treatments", title: "Clinically review all treatment pages", detail: "Clinical sections were rewritten in neutral language from the old site and are hidden publicly until an admin approves each treatment." },
  { area: "Treatments", title: "Confirm whether Midface Thread Lift is offered", detail: "Appears only in a blog post. Seeded as a draft treatment page." },
  { area: "Treatments", title: "Provide content for Body Contouring", detail: "The old menu linked 'Body Contouring' to the liposuction page. Confirm the procedures it should cover." },
  { area: "Treatments", title: "Confirm the patient-care process steps", detail: "Enquiry → consultation → assessment & plan → treatment & aftercare (homepage and treatment pages)." },
  { area: "Content", title: "Clinically review migrated blog articles", detail: "4 articles migrated (3 duplicate liposculpture posts consolidated). Each has review notes listing claims to verify." },
  { area: "Content", title: "Decide on pricing, EMI and discounts", detail: "Old pages published price ranges, EMI options and discounts. None were migrated." },
  { area: "Compliance", title: "Before/after gallery not migrated", detail: "26+ patient before/after images were not migrated. Any future clinical imagery needs a verified lawful basis under NMC guidance and the DPDP Act — consent alone is not sufficient for promotional use." },
  { area: "Compliance", title: "Legal review of Privacy Policy, Terms and Medical Disclaimer", detail: "Drafts are published with a 'draft' label. Review against the DPDP Act, 2023 and notified Rules before launch." },
  { area: "Compliance", title: "Appoint a grievance contact for personal data", detail: "Name and contact for data-protection requests to include in the Privacy Policy." },
  { area: "Compliance", title: "Review against current NMC advertising guidance", detail: "Confirm all public copy complies with the NMC guidelines on ethical advertising and public communication current at launch." },
  { area: "Technical", title: "Configure email notifications", detail: "Set EMAIL_PROVIDER and credentials so new enquiries notify the clinic and patients receive acknowledgements." },
  { area: "Technical", title: "Point the domain and verify redirects", detail: "After DNS cut-over, spot-check the 49 permanent redirects listed in docs/REDIRECTS.md and submit the new sitemap in Google Search Console." },
  { area: "Content", title: "Review the three new patient guides", detail: "Guides on checking a surgeon's qualifications, preparing for a consultation and questions to ask (/guides) are general, non-promotional patient information written for the redesign. Dr. Sobti should read and approve them before launch; edit or remove any line he disagrees with." },
  { area: "Compliance", title: "Approve the AI-generated illustrations and their disclosure", detail: "Sculpture, instrument and fabric images (and the 3D relief on the home page) were generated with Higgsfield. They show no people. Each is recorded in the media library with its provenance, and the footer and /image-credits disclose them. Confirm this approach against the NMC guidelines on AI-generated promotional content (6 October 2026) and replace any image the clinic prefers not to use." },
  { area: "Brand", title: "Supply the master logo file if one exists", detail: "The site uses a vector redraw (trace) of the 240px logo from the old website. If the clinic or its designer has the original vector artwork, replace public/brand/amulya-logo.svg and src/components/site/logo-path.ts." },
  { area: "Doctor profile", title: "Confirm the recoloured portrait", detail: "In the client-supplied portrait the mint wall behind Dr. Sobti was recoloured to the site's pale aqua. Nothing about him was altered. Confirm he is happy with it, or use the original in Admin → Doctor profile." },
  { area: "Marketing", title: "Set up analytics (optional)", detail: "Set NEXT_PUBLIC_PLAUSIBLE_DOMAIN for cookieless statistics, or NEXT_PUBLIC_GA_MEASUREMENT_ID for Google Analytics 4 (shown only after visitors agree). See docs/MARKETING.md. Update the privacy policy to name the tool chosen." },
  { area: "Marketing", title: "Claim and update the Google Business Profile", detail: "Use the tracked link from Admin → Campaign links (Google Business Profile preset) as the website button, keep the name, address and phone identical to the website, and add the categories 'Plastic surgeon' and 'Plastic surgery clinic'. Do not offer incentives for reviews." },
];
