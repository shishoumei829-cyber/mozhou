import { Heart, MapPin, Clock, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";

export function Profile() {
  const recentVisits = [
    { id: "yulong-snow-mountain", name: "玉龙雪山", date: "2026年4月5日" },
    { id: "lijiang-old-town", name: "丽江古城", date: "2026年4月3日" },
    { id: "lugu-lake", name: "泸沽湖", date: "2026年3月28日" }
  ];

  const favorites = [
    { id: "yulong-snow-mountain", name: "玉龙雪山" },
    { id: "shangri-la", name: "香格里拉" }
  ];

  return (
    <div className="min-h-full pb-6">
      <div className="px-6 pt-12 pb-8">
        <h1 className="text-3xl mb-2">我的</h1>
        <p className="text-muted-foreground">探索记录与收藏</p>
      </div>

      <div className="px-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm opacity-80 mb-1">本月探索</p>
              <p className="text-4xl">3</p>
            </div>
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <MapPin className="w-8 h-8" />
            </div>
          </div>
          <p className="text-sm opacity-80">继续探索，发现更多精彩</p>
        </motion.div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <h2 className="text-xl">最近访问</h2>
            </div>
          </div>

          <div className="space-y-3">
            {recentVisits.map((visit, index) => (
              <motion.div
                key={visit.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={`/destination/${visit.id}`}>
                  <motion.div
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-muted/50"
                  >
                    <div>
                      <h4 className="mb-1">{visit.name}</h4>
                      <p className="text-sm text-muted-foreground">{visit.date}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5" />
              <h2 className="text-xl">我的收藏</h2>
            </div>
          </div>

          <div className="space-y-3">
            {favorites.map((fav, index) => (
              <motion.div
                key={fav.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Link to={`/destination/${fav.id}`}>
                  <motion.div
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-muted/50"
                  >
                    <h4>{fav.name}</h4>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
