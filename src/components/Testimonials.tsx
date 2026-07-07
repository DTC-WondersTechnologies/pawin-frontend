import React from 'react';
import Animated from './Animated';
import { api } from '../services/api';
import { CircularTestimonials } from './ui/circular-testimonials';

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = React.useState<{ quote: string; name: string; designation: string; src: string }[]>([]);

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
            designation: role?.content_value || '',
            quote: quote?.content_value || '',
            src: avatar?.content_value || `https://picsum.photos/seed/review${num}/400/400`,
          };
        });
        setTestimonials(result);
      } catch {}
    };
    fetchReviews();
  }, []);

  return testimonials.length > 0 ? (
    <section className="py-20 bg-slate-900">
      <div className="container mx-auto px-6">
        <Animated className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Voices of Our Community</h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            See what people are saying about their experience with PAWIN.
          </p>
        </Animated>

        <div className="flex justify-center">
          <CircularTestimonials
            testimonials={testimonials}
            autoplay={true}
            colors={{
              name: "#f7f7ff",
              designation: "#94a3b8",
              testimony: "#e2e8f0",
              arrowBackground: "#1e293b",
              arrowForeground: "#f1f1f7",
              arrowHoverBackground: "#ffae1f",
            }}
            fontSizes={{
              name: "28px",
              designation: "18px",
              quote: "18px",
            }}
          />
        </div>
      </div>
    </section>
  ) : null;
};

export default Testimonials;
