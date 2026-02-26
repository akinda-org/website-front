import { RouterProvider } from "react-router-dom";
import { useIsMobileView } from "./hooks/useIsMobileView";
import { mobileRouter } from "./mobile-view/routes/router";
import { router } from "./router/router";
import { SEO } from "./components/SEO/SEO";
import { StructuredData } from "./components/SEO/StructuredData";

function App() {
  const isMobileView = useIsMobileView();
  const activeRouter = isMobileView ? mobileRouter : router;

  return (
    <>
      <SEO />
      <StructuredData type="Organization" />
      <StructuredData type="WebSite" />
      <RouterProvider router={activeRouter} />
    </>
  );
}

export default App;
