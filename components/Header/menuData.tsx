import { Menu } from "@/types";

// The header adds "Book a call" after these links (see ./index.tsx).
const menuData: Menu[] = [
  {
    id: 1,
    title: "Home",
    path: "/",
    newTab: false,
  },
  {
    id: 3,
    title: "Services",
    path: "#services",
    newTab: false,
  },
  {
    id: 2,
    title: "Products",
    path: "/products",
    newTab: false,
  },
  {
    id: 4,
    title: "Handbooks",
    path: "/handbooks",
    newTab: false,
  },
  {
    id: 5,
    title: "Articles",
    path: "/articles",
    newTab: false,
  },
];
export default menuData;
