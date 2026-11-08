import { cn } from "@/lib/utils";
import {
  TestimonialCard,
  type TestimonialAuthor,
} from "@/components/ui/testimonial-card";

interface TestimonialsSectionProps {
  title: string;
  description: string;
  testimonials: Array<{
    author: TestimonialAuthor;
    text: string;
    href?: string;
  }>;
  className?: string;
}

export function TestimonialsSection({
  title,
  description,
  testimonials,
  className,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  const copiesPerSet = Math.max(2, Math.ceil(8 / testimonials.length));
  const testimonialSet = Array.from({ length: copiesPerSet }, () => testimonials).flat();

  return (
    <section
      className={cn(
        "bg-slate-900 px-0 py-12 text-foreground sm:py-24 md:py-32",
        className
      )}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-4 text-center sm:gap-16">
        <div className="flex flex-col items-center gap-4 px-4 sm:gap-8">
          <h2 className="max-w-[720px] text-3xl font-semibold leading-tight text-white sm:text-5xl sm:leading-tight">
            {title}
          </h2>
          <p className="max-w-[600px] text-base font-medium text-slate-400 sm:text-xl">
            {description}
          </p>
        </div>

        <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
          <div className="pawin-testimonials-marquee-container group flex w-full overflow-hidden p-2">
            <div className="pawin-testimonials-marquee flex w-max shrink-0 flex-row gap-4">
              {[0, 1].map((setIndex) => (
                <div
                  key={setIndex}
                  className="flex shrink-0 flex-row gap-4"
                  aria-hidden={setIndex === 1}
                >
                  {testimonialSet.map((testimonial, index) => (
                    <TestimonialCard
                      key={`${setIndex}-${index}`}
                      {...testimonial}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-slate-900 to-transparent sm:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-slate-900 to-transparent sm:block" />
        </div>
      </div>
    </section>
  );
}
