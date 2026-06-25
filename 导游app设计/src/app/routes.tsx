import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./components/Home";
import { Explore } from "./components/Explore";
import { Destination } from "./components/Destination";
import { Profile } from "./components/Profile";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "explore", Component: Explore },
      { path: "destination/:id", Component: Destination },
      { path: "profile", Component: Profile },
    ],
  },
]);
