 import React from "react";
 import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
 import LoginPage from "./components/LoginPage";
 import MetricsReport from "./components/MetricsReport";

 const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
   const isAuthenticated = localStorage.getItem("accessToken");
   return isAuthenticated ? children : <Navigate to="/login" />;
 };

 const App: React.FC = () => {
   return (
     <Router>
       <Routes>
         <Route path="/login" element={<LoginPage />} />
         <Route
           path="/report"
           element={
             <PrivateRoute>
               <MetricsReport />
             </PrivateRoute>
           }
         />
         <Route path="*" element={<Navigate to="/login" />} />
       </Routes>
     </Router>
   );
 };

 export default App;
