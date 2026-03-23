import React from 'react';
import { useNavigate } from 'react-router-dom';
import Animated from './Animated';

interface InnovationCardProps {
  image: string;
  category: string;
  title: string;
  description: string;
  categoryColor: string;
}

const InnovationCard: React.FC<InnovationCardProps> = ({ image, category, title, description, categoryColor }) => {
  return (
    <div className="relative rounded-xl overflow-hidden group">
      <img src={image} alt={title} className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
      <div className="absolute bottom-0 left-0 p-6 text-white">
        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${categoryColor}`}>
          {category}
        </span>
        <h3 className="text-2xl font-bold mt-2">{title}</h3>
        <p className="text-slate-300 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 max-h-0 group-hover:max-h-40 overflow-hidden">
          {description}
        </p>
      </div>
    </div>
  );
};

const FeaturedInnovations: React.FC = () => {
  const innovations = [
    {
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      category: "Consultancy",
      title: "Expert Consultancy Services",
      description: "Professional consulting services providing strategic guidance and solutions tailored to your business needs.",
      categoryColor: "bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300",
      slug: "expert-consultancy-services"
    },
    {
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      category: "E-commerce",
      title: "E-commerce Solutions",
      description: "Comprehensive e-commerce services including platform development and sales optimization.",
      categoryColor: "bg-green-500/30 text-green-300",
      slug: "e-commerce-solutions"
    },
    {
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
      category: "Mentorship",
      title: "Entrepreneur & Business Mentorship",
      description: "Personalized mentorship programs designed to empower entrepreneurs with succeeding skills.",
      categoryColor: "bg-purple-500/30 text-purple-300",
      slug: "entrepreneur-business-mentorship"
    }
  ];

  const navigate = useNavigate();

  return (
    <section className="py-20 bg-slate-900">
      <div className="container mx-auto px-6">
        <Animated className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">What We Do</h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Discover our core specialized services designed to drive innovation and growth.
          </p>
        </Animated>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {innovations.map((item, index) => (
            <Animated key={item.title} delay={index * 150}>
              <div 
                onClick={() => navigate(`/projects/${item.slug}`)}
                className="cursor-pointer transition-transform duration-300 hover:-translate-y-2"
              >
                <InnovationCard {...item} />
              </div>
            </Animated>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedInnovations;
