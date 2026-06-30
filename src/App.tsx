import { RouterProvider } from "react-router-dom";
import { router } from "./router/router";
import { SEO } from "./components/SEO/SEO";
import { StructuredData } from "./components/SEO/StructuredData";
import { useAmplitudeRouterTracking } from "./analytics/useAmplitudeRouterTracking";

function App() {
  useAmplitudeRouterTracking();

  return (
    <>
      <SEO />
      <StructuredData type="Organization" />
      <StructuredData type="WebSite" />
      <RouterProvider router={router} />
    </>
  );
}

export default App;
