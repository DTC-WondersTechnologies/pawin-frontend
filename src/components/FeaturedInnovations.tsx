import React from "react";
import { useNavigate } from "react-router-dom";
import Animated from "./Animated";
import { api } from "../services/api";
import { FlippingCard } from "./ui/flipping-card";
import { ArrowRight } from "lucide-react";

interface InnovationData {
  image: string;
  category: string;
  title: string;
  description: string;
  categoryColor: string;
  slug: string;
}

const baseInnovations: InnovationData[] = [
  {
    image: "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Innovation",
    title: "Innovation & Entrepreneurship",
    description: "Empowering minds to create lasting solutions through cutting-edge entrepreneurial support. We connect founders with the mentorship, tools, and funding structures they need to turn bold ideas into thriving, scalable ventures.",
    categoryColor: "bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300",
    slug: "innovation-entrepreneurship"
  },
  {
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Strategy",
    title: "Business Strategy & Consultancy",
    description: "Delivering excellence with international standards to drive business growth. Our consultants partner with organisations to sharpen strategy, optimize operations, and build resilient roadmaps for sustainable success.",
    categoryColor: "bg-blue-500/30 text-blue-300",
    slug: "business-strategy-consultancy"
  },
  {
    image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Digital",
    title: "E-Commerce & Digital Transformation",
    description: "Connecting Africa to the global economy through modern digital infrastructure. We equip businesses with the platforms, payments, and online presence to sell, scale, and compete on the world stage.",
    categoryColor: "bg-green-500/30 text-green-300",
    slug: "ecommerce-digital-transformation"
  },
  {
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Education",
    title: "Training, Mentorship & Capacity Building",
    description: "Unlocking hidden potential through personalized mentorship and professional training. From skills development to leadership coaching, we help individuals and teams reach their full capability.",
    categoryColor: "bg-purple-500/30 text-purple-300",
    slug: "training-mentorship-capacity-building"
  },
  {
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Development",
    title: "Agriculture, Mining & Construction",
    description: "Driving Africa’s sustainable development through core industrial innovation. We partner with enterprises across these sectors to modernize processes, improve standards, and deliver lasting impact.",
    categoryColor: "bg-emerald-500/30 text-emerald-300",
    slug: "agriculture-mining-construction"
  },
  {
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Growth",
    title: "Partnerships, Grants & Investment",
    description: "Building bridges for growth and impact through strategic financial connections. We connect ambitious projects with the partners, grants, and investors needed to unlock their full potential.",
    categoryColor: "bg-red-500/30 text-red-300",
    slug: "partnerships-grants-investment"
  },
  {
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
    category: "Research",
    title: "Research Consultancy",
    description: "Turning evidence into actionable insight through market studies, feasibility assessments, and data-driven analysis. We help organizations understand opportunities and make confident decisions across African markets.",
    categoryColor: "bg-cyan-500/30 text-cyan-300",
    slug: "research-consultancy"
  }
];

const FeaturedInnovations: React.FC = () => {
  const [innovations, setInnovations] = React.useState<InnovationData[]>(baseInnovations);
  const navigate = useNavigate();

  React.useEffect(() => {
    const fetchImages = async () => {
      const response = await api.getMedia();
      if (response.data) {
        setInnovations(prev =>
          prev.map((item, idx) => {
            const match = response.data?.find((d: any) => d.id === `innovation_${idx + 1}_image`);
            return match ? { ...item, image: match.content_value } : item;
          })
        );
      }
    };
    fetchImages();
  }, []);

  return (
    <section className="py-20 bg-slate-900">
      <div className="container mx-auto px-6">
        <Animated className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 uppercase tracking-tight">What We Do</h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Discover our core specialized pillars designed to drive innovation and growth across the continent.
          </p>
        </Animated>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
          {innovations.map((item, index) => (
            <Animated key={item.slug} delay={index * 150}>
              <div className="h-72 sm:h-80 md:h-96">
                <FlippingCard
                  frontContent={
                    <CardFront
                      image={item.image}
                      category={item.category}
                      title={item.title}
                      categoryColor={item.categoryColor}
                    />
                  }
                  backContent={
                    <CardBack
                      title={item.title}
                      description={item.description}
                      onLearnMore={() => navigate(`/projects/${item.slug}`)}
                    />
                  }
                />
              </div>
            </Animated>
          ))}
        </div>
      </div>
    </section>
  );
};

function CardFront({
  image,
  category,
  title,
  categoryColor,
}: {
  image: string;
  category: string;
  title: string;
  categoryColor: string;
}) {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl">
      <img
        src={image}
        alt={title}
        className="h-full w-full flex-1 min-h-0 object-cover rounded-md"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent"></div>
      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${categoryColor} inline-block mb-2`}
        >
          {category}
        </span>
        <h3 className="text-sm sm:text-lg font-bold leading-tight line-clamp-2">{title}</h3>
      </div>
    </div>
  );
}

function CardBack({
  title,
  description,
  onLearnMore,
}: {
  title: string;
  description: string;
  onLearnMore: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-4 sm:p-6 text-center">
      <h3 className="text-base sm:text-lg font-bold text-white leading-tight mb-3">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-5 mb-4">
        {description}
      </p>
      <button
        onClick={onLearnMore}
        className="mt-auto inline-flex items-center gap-2 rounded-lg bg-[#ffae1f] text-white px-4 py-2 text-sm font-medium hover:opacity-90 transition-all"
      >
        Learn More
        <ArrowRight size={16} />
      </button>
    </div>
  );
}

export default FeaturedInnovations;