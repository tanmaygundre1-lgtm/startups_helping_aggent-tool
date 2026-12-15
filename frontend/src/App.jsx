import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";

const AuthenticatedApp = lazy(() => import("./AuthenticatedApp"));

function App() {
 return (
   <BrowserRouter>
     <Routes>
       <Route path="/" element={<LandingPage />} />
       <Route
         path="/*"
         element={
           <Suspense fallback={<div className="app-loading">Loading StartupLink…</div>}>
             <AuthenticatedApp />
           </Suspense>
         }
       />
     </Routes>
   </BrowserRouter>
 );
}

export default App;
