import { BrowserRouter } from "react-router-dom";

import { Cursor, AnimatedPixelCat } from "@/components";
import Preloader from "@/components/Preloader";
import AppRoutes from "@/routes/AppRoutes";

function App() {
  return (
    <BrowserRouter>

      <Preloader />

      <Cursor follower={<AnimatedPixelCat />} followerSize={36} />

      <AppRoutes />

    </BrowserRouter>
  );
}

export default App;