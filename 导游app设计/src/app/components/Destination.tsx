import { useParams, useNavigate } from "react-router";
import { ArrowLeft, MapPin, Mountain, Calendar, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { destinations } from "../data/destinations";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function Destination() {
  const { id } = useParams();
  const navigate = useNavigate();
  const destination = destinations.find((d) => d.id === id);

  if (!destination) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">景点未找到</p>
      </div>
    );
  }

  const imageMap: Record<string, string> = {
    "yulong-snow-mountain": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
    "lijiang-old-town": "https://images.unsplash.com/photo-1528127269322-539801943592?w=1200&q=80",
    "lugu-lake": "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=1200&q=80",
    "shangri-la": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
    "stone-forest": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
    "erhai-lake": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80"
  };

  return (
    <div className="min-h-full">
      <div className="relative">
        <div className="aspect-[4/3] relative">
          <ImageWithFallback
            src={imageMap[destination.id] || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80"}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)}
          className="absolute top-12 left-6 p-2 rounded-full bg-background/80 backdrop-blur-xl"
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
      </div>

      <div className="px-6 -mt-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-4xl mb-2">{destination.name}</h1>
            <p className="text-lg text-muted-foreground mb-4">{destination.nameEn}</p>

            <div className="flex flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{destination.location}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted">
                <Mountain className="w-4 h-4" />
                <span className="text-sm">{destination.altitude}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">{destination.bestTime}</span>
              </div>
            </div>

            <p className="text-foreground/80 leading-relaxed">
              {destination.description}
            </p>
          </div>

          <Section icon={Sparkles} title="文化" items={destination.culture} />
          <Section icon={Sparkles} title="历史" items={destination.history} />
          <Section icon={Sparkles} title="民俗传说" items={destination.folklore} />
          <Section icon={Sparkles} title="旅行建议" items={destination.tips} />
        </motion.div>
      </div>

      <div className="h-20" />
    </div>
  );
}

function Section({ icon: Icon, title, items }: { icon: any; title: string; items: string[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Icon className="w-5 h-5" />
        <h2 className="text-xl">{title}</h2>
      </div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex gap-3"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2.5 flex-shrink-0" />
            <p className="text-foreground/80 leading-relaxed flex-1">{item}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
