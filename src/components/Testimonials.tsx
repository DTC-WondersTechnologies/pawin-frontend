import React from 'react';
import Animated from './Animated';
import { api } from '../services/api';

interface TestimonialCardProps {
  quote: string;
  avatar: string;
  name: string;
  role: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ quote, avatar, name, role }) => {
  return (
    <div className="bg-accent/10 dark:bg-slate-800/40 p-8 rounded-xl border border-border h-full transition-all duration-300 hover:shadow-lg backdrop-blur-sm">
      <p className="text-muted-foreground mb-6 italic leading-relaxed">"{quote}"</p>
      <div className="flex items-center">
        <img src={avatar} alt={name} className="w-12 h-12 rounded-full mr-4 border border-border" />
        <div>
          <p className="font-bold text-foreground">{name}</p>
          <p className="text-sm font-semibold text-primary">{role}</p>
        </div>
      </div>
    </div>
  );
};

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = React.useState<TestimonialCardProps[]>([]);
  const [slideIndex, setSlideIndex] = React.useState(0);

  React.useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await api.getMedia();
        if (!response.data) return;
        const reviewIds = new Set<number>();
        response.data.forEach((d: any) => {
          const match = d.id?.match(/^review_(\d+)_name$/);
          if (match) reviewIds.add(parseInt(match[1]));
        });
        const sortedIds = [...reviewIds].sort((a, b) => a - b);
        if (sortedIds.length === 0) return;
        const result = sortedIds.map((num) => {
          const name = response.data.find((d: any) => d.id === `review_${num}_name`);
          const role = response.data.find((d: any) => d.id === `review_${num}_role`);
          const quote = response.data.find((d: any) => d.id === `review_${num}_quote`);
          const avatar = response.data.find((d: any) => d.id === `review_${num}_avatar`);
          return {
            name: name?.content_value || 'Reviewer',
            role: role?.content_value || '',
            quote: quote?.content_value || '',
            avatar: avatar?.content_value || `https://picsum.photos/seed/review${num}/100/100`,
          };
        });
        setTestimonials(result);
      } catch {}
    };
    fetchReviews();
  }, []);

  const totalSlides = Math.ceil(testimonials.length / 3);

  React.useEffect(() => {
    if (totalSlides < 2) return;
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(interval);
  }, [totalSlides]);

  const goToSlide = (i: number) => setSlideIndex(i);

  return testimonials.length > 0 ? (
    <section className="py-20 bg-slate-900">
      <div className="container mx-auto px-6">
        <Animated className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Voices of Our Community</h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            See what people are saying about their experience with PAWIN.
          </p>
        </Animated>

        <div className="relative max-w-6xl mx-auto">
          <div className="overflow-hidden">
            <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${slideIndex * 100}%)` }}>
              {Array.from({ length: totalSlides }).map((_, pageIdx) => (
                <div key={pageIdx} className="grid md:grid-cols-1 lg:grid-cols-3 gap-8 min-w-full">
                  {testimonials.slice(pageIdx * 3, pageIdx * 3 + 3).map((item, i) => (
                    <Animated key={item.name} delay={i * 100}>
                      <TestimonialCard {...item} />
                    </Animated>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {totalSlides > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button key={i} onClick={() => goToSlide(i)} className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === slideIndex ? 'bg-[#ffae1f] w-6' : 'bg-slate-600 hover:bg-slate-500'}`} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  ) : null;
};

export default Testimonials;
