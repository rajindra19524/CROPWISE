import { createBrowserRouter } from "react-router-dom";
import RootLayout from "../layout/root";
import Home from "../pages/home";
import LayoutAuth from "../layout/layoutAuth";
import LoginCreative from "../pages/login-creative";
import ResetCreative from "../pages/reset-creative";

//--------------------------------------------------
import PrivateRoute from "../utils/PrivateRoute";
import UserDetails from "../pages/user/user-details";

import Products from "../pages/products/products";
import AddProducts from "../pages/products/add-products";
import UpdateProducts from "../pages/products/update-products";
import Orders from "../pages/orders/Orders";
import Jobs from "../pages/job/jobs";
import AddJobs from "../pages/job/add-jobs";
import UpdateJobs from "../pages/job/update-jobs";
import Job from "../pages/job/job";

export const router = createBrowserRouter([
    {
        path: "/",
        element: (
            <PrivateRoute>
              <RootLayout />
            </PrivateRoute>
          ),
        children: [
            {
                path: "/",
                element: <Home />
            },
            {
                path: "/admin/products",
                element: <Products />
            },
            {
                path: "/admin/product/create",
                element: <AddProducts />
            },
            {
                path: "/admin/crop/edit/:id",
                element: <UpdateProducts />
            },
            {
                path: "/admin/order",
                element: <Orders />
            },
            {
                path: "/admin/user-list",
                element: <UserDetails />
            },

            {
                path: "/admin/all-job",
                element: <Jobs />
            },
            {
                path: "/admin/job",
                element: <Job />
            },
            {
                path: "/admin/job/create",
                element: <AddJobs />
            },
            {
                path: "/admin/job/edit/:id",
                element: <UpdateJobs />
            },
            
        ]
    },
    {
        path: "/",
        element: <LayoutAuth />,
        children: [
            {
                path: "/authentication/login/creative",
                element: <LoginCreative />
            },
            {
                path: "/authentication/reset/creative",
                element: <ResetCreative />
            },
        ]
    }
])