import Image from 'next/image';
import { getPublicFaqs } from '@/lib/serverApi';
import { FaqAccordion, type FaqItem } from './FaqAccordion';

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Do I need to print the whole pack?',
    answer:
      "Print just the pages you want for today's activity. Save the rest for another day.",
  },
  {
    id: 'faq-2',
    question: 'What ages are the activities for?',
    answer:
      'All Kagaz Gully activity packs are thoughtfully designed for children aged 2–5, with simple cut, fold, and colour steps.',
  },
  {
    id: 'faq-3',
    question: 'Where do I find my PDFs after payment?',
    answer:
      'Right after payment, your instant download link appears on the thank-you page and is also sent to your email.',
  },
  {
    id: 'faq-4',
    question: 'Which purchase includes Kids News Desk?',
    answer:
      'The complete play bundle includes a free weekly Kids News Desk subscription along with all 11 printable activity packs.',
  },
];

async function fetchPublicFaqs(): Promise<FaqItem[]> {
  const faqs = (await getPublicFaqs()) as FaqItem[];
  return faqs.length > 0 ? faqs : DEFAULT_FAQS;
}

export async function FaqSection() {
  const faqs = await fetchPublicFaqs();

  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto max-w-7xl py-6 sm:py-12"
    >
      <div className="grid items-start gap-5 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCF1ED] to-[#F7E3DE] p-4 shadow-[0_10px_28px_rgba(82,10,56,0.07)] sm:gap-6 sm:rounded-none sm:border-0 sm:bg-none sm:p-0 sm:shadow-none lg:grid-cols-12 lg:gap-10">
        {/* Left Heading + Cute Peeking Paper Character */}
        <div className="flex flex-col items-center gap-2 text-center lg:col-span-5 lg:items-start lg:gap-5 lg:text-left">
          <span className="inline-block rounded-full bg-[#FBE0DF] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#9C2B27] sm:text-xs">
            Got Questions?
          </span>

          <h2
            id="faq-heading"
            className="font-display text-[1.65rem] font-bold leading-[1.06] tracking-tight text-plum sm:text-4xl lg:text-[40px]"
          >
            Questions from parents
          </h2>

          <div className="relative w-28 sm:w-40 lg:w-52">
            <Image
              src="/FandQ/Cheerful%20Character%20Peeking%20Over%20Sign.png"
              alt="Cheerful Kagaz Gully character peeking over sign"
              width={420}
              height={400}
              quality={85}
              sizes="210px"
              className="h-auto w-full object-contain drop-shadow-[0_14px_20px_rgba(82,10,56,0.1)]"
            />
          </div>
        </div>

        {/* Right Accordion */}
        <div className="lg:col-span-7">
          <FaqAccordion faqs={faqs} />
        </div>
      </div>
    </section>
  );
}
