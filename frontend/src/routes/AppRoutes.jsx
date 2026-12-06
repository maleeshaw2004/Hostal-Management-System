import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import ResidentDashboard from "../modules/residents/ResidentDashboard";
import CreateTicket from "../modules/residents/CreateTicket";
import ManagerRegister from "../modules/property/ManagerRegister";

import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/register/manager" element={<ManagerRegister />} />

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute allowedRoles={["PROPERTY_MANAGER"]}>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/resident/dashboard"
                element={
                    <ProtectedRoute allowedRoles={["RESIDENT"]}>
                        <ResidentDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/resident/tickets/new"
                element={
                    <ProtectedRoute allowedRoles={["RESIDENT"]}>
                        <CreateTicket />
                    </ProtectedRoute>
                }
            />

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default AppRoutes;
