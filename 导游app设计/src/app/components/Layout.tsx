import { Outlet, Link, useLocation } from "react-router";
import { Home, Compass, User } from "lucide-react";
import { motion } from "motion/react";

export function Layout() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>

      <nav className="relative border-t border-border/50 bg-background/95 backdrop-blur-2xl shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
        {/* 顶部装饰线 */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

        <div className="flex items-center justify-around h-20 max-w-md mx-auto px-8">
          <Link to="/" className="flex flex-col items-center gap-1.5 relative">
            <motion.div
              whileTap={{ scale: 0.85 }}
              className="relative"
            >
              <motion.div
                animate={{
                  scale: isActive("/") ? 1 : 0,
                  opacity: isActive("/") ? 1 : 0,
                }}
                className="absolute -inset-2 bg-primary/10 rounded-2xl blur-sm"
              />
              <div
                className={`p-3 rounded-2xl transition-all duration-300 relative ${
                  isActive("/")
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Home className="w-5 h-5" />
              </div>
            </motion.div>
            <motion.span
              animate={{
                scale: isActive("/") ? 1 : 0.9,
                opacity: isActive("/") ? 1 : 0.7,
              }}
              className={`text-[11px] transition-all ${
                isActive("/") ? "text-foreground font-medium" : "text-muted-foreground"
              }`}
            >
              首页
            </motion.span>
          </Link>

          <Link to="/explore" className="flex flex-col items-center gap-1.5 relative">
            <motion.div
              whileTap={{ scale: 0.85 }}
              className="relative"
            >
              <motion.div
                animate={{
                  scale: isActive("/explore") ? 1 : 0,
                  opacity: isActive("/explore") ? 1 : 0,
                }}
                className="absolute -inset-2 bg-primary/10 rounded-2xl blur-sm"
              />
              <div
                className={`p-3 rounded-2xl transition-all duration-300 relative ${
                  isActive("/explore")
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Compass className="w-5 h-5" />
              </div>
            </motion.div>
            <motion.span
              animate={{
                scale: isActive("/explore") ? 1 : 0.9,
                opacity: isActive("/explore") ? 1 : 0.7,
              }}
              className={`text-[11px] transition-all ${
                isActive("/explore") ? "text-foreground font-medium" : "text-muted-foreground"
              }`}
            >
              探索
            </motion.span>
          </Link>

          <Link to="/profile" className="flex flex-col items-center gap-1.5 relative">
            <motion.div
              whileTap={{ scale: 0.85 }}
              className="relative"
            >
              <motion.div
                animate={{
                  scale: isActive("/profile") ? 1 : 0,
                  opacity: isActive("/profile") ? 1 : 0,
                }}
                className="absolute -inset-2 bg-primary/10 rounded-2xl blur-sm"
              />
              <div
                className={`p-3 rounded-2xl transition-all duration-300 relative ${
                  isActive("/profile")
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <User className="w-5 h-5" />
              </div>
            </motion.div>
            <motion.span
              animate={{
                scale: isActive("/profile") ? 1 : 0.9,
                opacity: isActive("/profile") ? 1 : 0.7,
              }}
              className={`text-[11px] transition-all ${
                isActive("/profile") ? "text-foreground font-medium" : "text-muted-foreground"
              }`}
            >
              我的
            </motion.span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
