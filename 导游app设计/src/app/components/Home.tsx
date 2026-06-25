import { useState } from "react";
import { Search, Compass, Sparkles, Mountain, Navigation, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";

export function Home() {
  const [isStarting, setIsStarting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const navigate = useNavigate();

  const handleStartJourney = () => {
    setIsStarting(true);
    // 这里连接后端导航功能
    setTimeout(() => {
      setIsStarting(false);
      alert("正在启动智能导览...");
    }, 1500);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate("/explore");
    }
  };

  return (
    <div className="min-h-full relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 pointer-events-none" />
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-primary/15 to-transparent rounded-full blur-3xl pointer-events-none"
      />

      <div className="relative z-10 min-h-full flex flex-col">
        {/* Header with search */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-6 pt-12 pb-6"
        >
          <div className="flex items-start justify-between gap-4 mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg flex-shrink-0"
            >
              <Compass className="w-7 h-7 text-primary-foreground" />
            </motion.div>

            {/* 搜索框 */}
            <motion.form
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              onSubmit={handleSearch}
              className="flex-1"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="搜索景点"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/80 backdrop-blur border-2 transition-all outline-none ${
                    isSearchFocused
                      ? "border-primary/30 bg-background shadow-lg"
                      : "border-transparent"
                  }`}
                />
              </div>
            </motion.form>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h1 className="text-4xl mb-3">云游</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              探索云南的文化瑰宝
              <br />
              聆听每一处风景的故事
            </p>
          </motion.div>
        </motion.div>

        {/* 主要内容区域 - 垂直居中 */}
        <div className="flex-1 flex items-center justify-center px-6 -mt-20">
          <div className="w-full max-w-md">
            {/* 中心装饰图标 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 150 }}
              className="mb-12"
            >
              <div className="relative mx-auto w-32 h-32">
                {/* 旋转光环 */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-dashed border-primary/30"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-4 rounded-full border-2 border-dotted border-primary/20"
                />

                {/* 中心图标 */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-2xl shadow-primary/40">
                    <Navigation className="w-10 h-10 text-primary-foreground" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 启动旅行按钮 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleStartJourney}
                disabled={isStarting}
                className="w-full py-5 rounded-2xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-xl shadow-primary/30 relative overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {isStarting ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-center gap-3"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Compass className="w-6 h-6" />
                      </motion.div>
                      <span className="text-lg">正在启动...</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="start"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-center gap-3"
                    >
                      <Navigation className="w-6 h-6" />
                      <span className="text-lg">启动旅行</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 按钮光效 */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
              </motion.button>

              <p className="text-center text-sm text-muted-foreground mt-4">
                智能导览将为您讲述景点的文化与历史
              </p>
            </motion.div>
          </div>
        </div>

        {/* 底部特色功能卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="px-6 pb-6 mt-auto"
        >
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Sparkles, label: "文化", count: "历史故事" },
              { icon: Mountain, label: "景点", count: "6个" },
              { icon: MapPin, label: "民俗", count: "传说" },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="rounded-2xl bg-muted/50 backdrop-blur p-4 text-center"
              >
                <item.icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                <p className="text-sm">{item.count}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
