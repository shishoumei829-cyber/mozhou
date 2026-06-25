import { useState } from "react";
import { Link } from "react-router";
import { Search, Mountain, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { destinations } from "../data/destinations";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function Explore() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDestinations = destinations.filter((dest) =>
    dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dest.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const imageMap: Record<string, string> = {
    "yulong-snow-mountain": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    "lijiang-old-town": "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
    "lugu-lake": "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80",
    "shangri-la": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    "stone-forest": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    "erhai-lake": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80"
  };

  return (
    <div className="min-h-full pb-6">
      <div className="sticky top-0 bg-background/80 backdrop-blur-xl z-10 px-6 pt-12 pb-6 border-b border-border">
        <h1 className="text-3xl mb-4">探索</h1>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="搜索景点或地区"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-muted border-0 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      <div className="px-6 pt-6">
        <div className="grid grid-cols-1 gap-4">
          {filteredDestinations.map((dest, index) => (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={`/destination/${dest.id}`}>
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  className="rounded-3xl overflow-hidden bg-muted"
                >
                  <div className="relative aspect-[16/10]">
                    <ImageWithFallback
                      src={imageMap[dest.id] || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80"}
                      alt={dest.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                      <h3 className="text-xl mb-1">{dest.name}</h3>
                      <div className="flex items-center gap-4 text-sm opacity-90">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{dest.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Mountain className="w-3 h-3" />
                          <span>{dest.altitude}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>

        {filteredDestinations.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground">未找到相关景点</p>
          </div>
        )}
      </div>
    </div>
  );
}
