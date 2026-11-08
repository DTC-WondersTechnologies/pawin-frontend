import React from 'react';
import Animated from './Animated';
import { Play } from 'lucide-react';
import { api } from '../services/api';

const PromoVideo: React.FC = () => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [videoUrl, setVideoUrl] = React.useState('v1.mp4');

  // Check if URL is a YouTube URL
  const isYouTubeUrl = (url: string): boolean => {
    return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+/.test(url);
  };

  // Extract video ID from YouTube URL
  const getYouTubeVideoId = (url: string): string => {
    const pattern = /(?:youtube\.com\/(?:[^\/]\/.*\/\d\/|(?:v|e(?:mbed)?)\/.*[?&]v=)|youtu\.?be\/)([^"&?\/\s]{11})/;
    const match = url.match(pattern);
    return match ? match[1] : '';
  };

  React.useEffect(() => {
    const fetchVideoUrl = async () => {
      const response = await api.getMedia();
      const match = response.data?.find((d: any) => d.id === 'promo_video_url');
      if (match) setVideoUrl(match.content_value);
    };
    fetchVideoUrl();
  }, []);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.muted = false;
        videoRef.current.volume = 1.0;
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ffae1f]/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <Animated>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Experience the <span className="text-[#ffae1f]">Impact</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              See how PAWIN is bridging the gap between local innovation and global investment, 
              driving sustainable development across the continent.
            </p>
          </Animated>
        </div>

        <Animated delay={200}>
          <div className="relative group max-w-5xl mx-auto">
            {/* Video Container - switches between YouTube iframe and HTML5 video */}
            <div className="aspect-video bg-slate-900 rounded-[2rem] border border-slate-800 overflow-hidden shadow-2xl relative group-hover:border-[#ffae1f]/30 transition-all duration-700">
              {isYouTubeUrl(videoUrl) ? (
                // YouTube Iframe Player
                <iframe
                  width="100%"
                  height="100%"
                  src={videoUrl + (videoUrl.includes('?') ? '&' : '?') + 'autoplay=0&mute=1&playsinline=1'}
                  title="PAWIN promo video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full object-cover"
                />
              ) : (
                // Original HTML5 Video Player
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700 cursor-pointer"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onClick={togglePlay}
                  poster="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142044/pawin_assets/Pawin%20banner_jpg.jpg"
                  playsInline
                  muted={false}
                >
                  <source src={videoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}
              
              {!isYouTubeUrl(videoUrl) && !isPlaying && <button
                  onClick={togglePlay}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-24 md:h-24 bg-[#ffae1f] rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(255,174,31,0.4)] hover:scale-110 hover:bg-[#ffbe4d] active:scale-95 transition-all z-30 group/btn"
                >
                  <Play className="size-7 md:size-10 text-slate-950 fill-slate-950 ml-1 group-hover/btn:scale-110 transition-transform" />
                  
                  {/* Ripple Effect */}
                  <div className="absolute inset-0 rounded-full bg-[#ffae1f]/20 animate-ping" />
                </button>
              }
              
              {/* YouTube-specific overlay (hide gradient for iframe) */}
              {isYouTubeUrl(videoUrl) ? (
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-transparent via-transparent to-transparent transition-opacity duration-500" />
              ) : (
                <div className={`absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0a0c10]/60 via-transparent to-transparent transition-opacity duration-500 ${isPlaying ? 'opacity-0' : 'opacity-100'}`} />
              )}
            </div>
          </div>
        </Animated>
      </div>
    </section>
  );
};

export default PromoVideo;
