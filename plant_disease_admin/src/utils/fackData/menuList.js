export const menuList = [
    {
        id: 0,
        name: "dashboards",
        path: "/",
        icon: 'feather-monitor',
        dropdownMenu: [
            {
                id: 1,
                name: "CRM",
                path: "/",
                subdropdownMenu: false
            }
        ]
    },
    {
        id: 5,
        name: "Products",
        path: "#",
        icon: 'feather-layers',
        dropdownMenu: [
            {
                id: 1,
                name: "Product List",
                path: "/admin/products",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Add Product",
                path: "/admin/product/create",
                subdropdownMenu: false
            },

        ]
    },
    {
        id: 1,
        name: "Orders",
        path: "#",
        icon: 'feather-shield',
        dropdownMenu: [
            {
                id: 1,
                name: "Order",
                path: "/admin/order",
                subdropdownMenu: false
            },

        ]
    },
    {
        id: 2,
        name: "Users",
        path: "#",
        icon: 'feather-users',
        dropdownMenu: [
            {
                id: 1,
                name: "User List",
                path: "/admin/user-list",
                subdropdownMenu: false
            },

        ]
    },
    {
        id: 5,
        name: "Jobs",
        path: "#",
        icon: 'feather-layers',
        dropdownMenu: [
            {
                id: 1,
                name: "All Jobs",
                path: "/admin/all-job",
                subdropdownMenu: false
            },
            {
                id: 1,
                name: "My Job List",
                path: "/admin/job",
                subdropdownMenu: false
            },
            {
                id: 2,
                name: "Add Job",
                path: "/admin/job/create",
                subdropdownMenu: false
            },

        ]
    },
    
    
]
