import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

export interface TestimonialAuthor {
  name: string;
  handle: string;
  avatar: string;
}

export interface TestimonialCardProps {
  author: TestimonialAuthor;
  text: string;
  href?: string;
  className?: string;
}

export function TestimonialCard({
  author,
  text,
  href,
  className,
}: TestimonialCardProps) {
  const content = (
    <>
      <div className="flex items-center gap-3">
        <Avatar
          src={author.avatar}
          alt={author.name}
          fallback={author.name}
          className="h-14 w-14 shrink-0"
          loading="lazy"
        />
        <div className="flex min-w-0 flex-col items-start">
          <h3 className="truncate text-base font-semibold leading-none text-slate-100">
            {author.name}
          </h3>
          {author.handle && (
            <p className="mt-1 truncate text-sm text-slate-400">{author.handle}</p>
          )}
        </div>
      </div>
      <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">{text}</p>
    </>
  );
  const cardClassName = cn(
    "flex w-[min(86vw,380px)] shrink-0 flex-col rounded-lg border-t border-slate-700",
    "bg-gradient-to-b from-slate-800/70 to-slate-800/20 p-5 text-start sm:p-7",
    "transition-colors duration-300 hover:from-slate-800 hover:to-slate-800/40",
    className
  );

  return href ? (
    <a href={href} className={cardClassName}>
      {content}
    </a>
  ) : (
    <div className={cardClassName}>{content}</div>
  );
}
