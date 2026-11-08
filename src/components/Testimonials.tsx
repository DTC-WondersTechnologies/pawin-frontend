import React from 'react';
import { api } from '../services/api';
import { TestimonialsSection } from '@/components/ui/testimonials-with-marquee';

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
      } catch (error) {
        console.error('Failed to load community reviews:', error);
      }
    };
    fetchReviews();
  }, []);

  return (
    <TestimonialsSection
      title="Voices of Our Community"
      description="See what people are saying about their experience with PAWIN."
      testimonials={testimonials.map((testimonial) => ({
        author: {
          name: testimonial.name,
          handle: testimonial.designation,
          avatar: testimonial.src,
        },
        text: testimonial.quote,
      }))}
    />
  );
};

export default Testimonials;
