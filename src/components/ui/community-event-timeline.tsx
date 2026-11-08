import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, MapPin, Pause, Play } from "lucide-react";

export interface CommunityEvent {
  id: number | string;
  title: string;
  description?: string | null;
  event_date: string;
  event_time: string;
  location_name: string;
  venue?: string | null;
  maps_url?: string | null;
  image_url?: string | null;
}

interface CommunityEventTimelineProps {
  events: CommunityEvent[];
}

function isPastEvent(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return date < today;
}

function EventCard({ event, passed }: { event: CommunityEvent; passed: boolean }) {
  const date = new Date(event.event_date);
  const dateLabel = Number.isNaN(date.getTime())
    ? event.event_date
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  const location = [event.location_name, event.venue].filter(Boolean).join(" • ");

  return (
    <article
      className={`relative z-10 max-h-full w-full overflow-y-auto rounded-lg border-t bg-gradient-to-b p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6 ${
        passed
          ? "border-slate-700 from-slate-800/70 to-slate-800/20 opacity-60 blur-[1.5px] grayscale transition-[filter,opacity,transform,box-shadow] hover:from-slate-800 hover:to-slate-800/40 hover:opacity-90 hover:blur-0 hover:grayscale-0"
          : "border-amber-500/60 from-slate-800/80 to-slate-800/30 hover:border-amber-400 hover:from-slate-800 hover:to-slate-800/50"
      }`}
    >
      <time
        dateTime={Number.isNaN(date.getTime()) ? undefined : date.toISOString()}
        className={`mb-3 block text-sm font-semibold ${passed ? "text-slate-400" : "text-amber-400"}`}
      >
        {dateLabel} <span className="text-slate-500">· {event.event_time}</span>
      </time>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className={`mb-2 text-lg font-semibold leading-tight sm:text-xl ${passed ? "text-slate-300" : "text-white"}`}>
            {event.title}
          </h3>
          {event.description && (
            <p className="line-clamp-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {event.description}
            </p>
          )}
        </div>
        {event.image_url && (
          <img
            src={event.image_url}
            alt=""
            loading="lazy"
            className="h-16 w-16 shrink-0 rounded-lg border border-slate-700 object-cover sm:h-20 sm:w-20"
          />
        )}
      </div>
      {location && (
        <div className="mt-4 flex items-start gap-2 text-sm text-slate-400">
          <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${passed ? "text-slate-500" : "text-amber-400"}`} />
          {event.maps_url ? (
            <a
              href={event.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="leading-relaxed transition-colors hover:text-amber-300 hover:underline"
            >
              {location}
            </a>
          ) : (
            <span className="leading-relaxed">{location}</span>
          )}
        </div>
      )}
    </article>
  );
}

export function CommunityEventTimeline({ events }: CommunityEventTimelineProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);
  const [scrollDistance, setScrollDistance] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);

  const stopPlayback = useCallback(() => {
    animationRef.current?.stop();
    animationRef.current = null;
    setIsPlaying(false);
  }, []);

  const moveTimeline = useCallback((direction: -1 | 1) => {
    stopPlayback();
    const viewportWidth = viewportRef.current?.clientWidth ?? 360;
    const step = Math.max(280, Math.min(420, viewportWidth * 0.72));
    const nextX = Math.max(-scrollDistance, Math.min(0, x.get() - direction * step));

    if (prefersReducedMotion) {
      x.set(nextX);
      return;
    }

    animationRef.current = animate(x, nextX, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    });
  }, [prefersReducedMotion, scrollDistance, stopPlayback, x]);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (prefersReducedMotion) {
      x.set(-scrollDistance);
      return;
    }

    animationRef.current?.stop();
    x.set(0);
    setIsPlaying(true);
    animationRef.current = animate(x, -scrollDistance, {
      duration: Math.max(4, events.length * 1.4),
      ease: "linear",
      onComplete: () => {
        animationRef.current = null;
        setIsPlaying(false);
      },
    });
  }, [events.length, isPlaying, prefersReducedMotion, scrollDistance, stopPlayback, x]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;

    const measure = () => {
      setScrollDistance(Math.max(0, track.scrollWidth - viewport.clientWidth));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(viewport);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [events.length]);

  useLayoutEffect(() => () => animationRef.current?.stop(), []);

  return (
    <section
      aria-label="Community meetups timeline"
      className="relative w-full py-8"
    >
      <div
        ref={viewportRef}
        className="relative min-h-[560px] overflow-hidden sm:min-h-[600px]"
      >
        <div className="relative w-full">
          <div className="mb-6 flex items-center justify-between gap-3 px-4 sm:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500 sm:tracking-[0.25em]">
              Use the arrows to explore meetups
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => moveTimeline(-1)}
                aria-label="Move timeline left"
                aria-controls="community-event-timeline"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-200 shadow-sm transition hover:border-amber-400/70 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? "Pause timeline playback" : "Play timeline from beginning"}
                aria-controls="community-event-timeline"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/70 bg-amber-500 text-slate-950 shadow-sm transition hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => moveTimeline(1)}
                aria-label="Move timeline right"
                aria-controls="community-event-timeline"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-200 shadow-sm transition hover:border-amber-400/70 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="relative">
            <motion.div
              ref={trackRef}
              style={{ x }}
              role="list"
              id="community-event-timeline"
              className={`relative flex w-max items-stretch px-[8vw] ${
                prefersReducedMotion ? "gap-4" : "gap-6"
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[calc(8vw+2.5rem)] right-0 top-1/2 z-0 h-px -translate-y-1/2 bg-amber-500/40 max-sm:top-5"
              />
              <div
                role="listitem"
                aria-label="PAWIN timeline start"
                className="relative flex h-[min(58vh,520px)] min-h-[400px] w-20 shrink-0 flex-col items-center max-sm:h-[520px] max-sm:min-h-0"
              >
                <div className="flex min-h-0 flex-1 items-end pb-5 max-sm:hidden" />
                <div className="relative z-30 flex h-10 shrink-0 items-center justify-center max-sm:absolute max-sm:inset-x-0 max-sm:top-0">
                  <img
                    src="/img/logo-icon.png"
                    alt="PAWIN"
                    className="relative z-30 h-12 w-12 object-contain max-sm:h-10 max-sm:w-10"
                  />
                </div>
                <div className="min-h-0 flex-1 pt-5 max-sm:hidden" />
              </div>
              {events.map((event, index) => {
                const passed = isPastEvent(event.event_date);
                const isAbove = index % 2 === 0;

                return (
                  <div
                    key={event.id}
                    role="listitem"
                    className="relative flex h-[min(58vh,520px)] min-h-[400px] w-[min(78vw,360px)] shrink-0 flex-col max-sm:h-[520px] max-sm:min-h-0 max-sm:w-[min(84vw,360px)]"
                  >
                    <div className="relative flex min-h-0 flex-1 items-end pb-5 max-sm:hidden">
                      {isAbove && <EventCard event={event} passed={passed} />}
                      {isAbove && (
                        <div
                          aria-hidden="true"
                          className={`absolute bottom-0 left-1/2 h-5 w-px -translate-x-1/2 ${passed ? "bg-slate-600" : "bg-amber-500/60"}`}
                        />
                      )}
                    </div>
                    <div className="relative z-20 flex h-10 shrink-0 items-center justify-center max-sm:absolute max-sm:inset-x-0 max-sm:top-0">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border-2 bg-slate-900 ${
                          passed
                            ? "border-slate-500"
                            : "border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.35)]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${passed ? "bg-slate-500" : "bg-amber-400"}`}
                        />
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute left-1/2 top-10 hidden h-5 w-px -translate-x-1/2 max-sm:block ${passed ? "bg-slate-600" : "bg-amber-500/60"}`}
                      />
                    </div>
                    <div className="relative min-h-0 flex-1 pt-5 max-sm:absolute max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-16 max-sm:min-h-0 max-sm:pt-0">
                      {!isAbove && <EventCard event={event} passed={passed} />}
                      {isAbove && (
                        <div className="hidden h-full max-sm:block">
                          <EventCard event={event} passed={passed} />
                        </div>
                      )}
                      {!isAbove && (
                        <div
                          aria-hidden="true"
                          className={`absolute left-1/2 top-0 h-5 w-px -translate-x-1/2 ${passed ? "bg-slate-600" : "bg-amber-500/60"}`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
              <div
                role="listitem"
                aria-label="Latest meetup"
                className="relative flex h-[min(58vh,520px)] min-h-[400px] w-8 shrink-0 flex-col items-center max-sm:h-[520px] max-sm:min-h-0"
              >
                <div className="flex min-h-0 flex-1 items-end pb-5 max-sm:hidden" />
                <div className="relative z-20 flex h-10 shrink-0 items-center justify-center max-sm:absolute max-sm:inset-x-0 max-sm:top-0">
                  <span className="h-3 w-3 rounded-full border-2 border-amber-400 bg-slate-900 shadow-[0_0_12px_rgba(251,191,36,0.3)]" />
                </div>
                <div className="min-h-0 flex-1 pt-5 max-sm:hidden" />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
