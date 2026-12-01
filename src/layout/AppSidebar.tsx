"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import {
  BoxCubeIcon,
  ChevronDownIcon,
  GridIcon,
  HorizontalDotsIcon,
  ListIcon,
  PageIcon,
  // PieChartIcon,
  // PlugInIcon,
  // TableIcon,
  UserCircleIcon,
} from "../icons/index";
import SidebarWidget from "./SidebarWidget";
import { PieChartIcon } from "lucide-react";
import BrandLogo from "@/components/common/BrandLogo";

type NavSubItem = {
  name: string;
  path?: string;
  draft?: boolean;
  new?: boolean;
  subItems?: NavSubItem[];
};

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: NavSubItem[];
};

const containsActivePath = (
  items: NavSubItem[],
  isPathActive: (path: string) => boolean
): boolean =>
  items.some((item) => {
    if (item.path && isPathActive(item.path)) return true;
    return item.subItems ? containsActivePath(item.subItems, isPathActive) : false;
  });

const othersItems: NavItem[] = [
  // {
  //   icon: <PieChartIcon />,
  //   name: "Charts",
  //   subItems: [
  //     { name: "Line Chart", path: "/line-chart", pro: false },
  //     { name: "Bar Chart", path: "/bar-chart", pro: false },
  //   ],
  // },
  {
    icon: <BoxCubeIcon />,
    name: "CRM",
    path: "https://crm.sandeep.ae",
  },
  // {
  //   icon: <PlugInIcon />,
  //   name: "Authentication",
  //   subItems: [
  //     { name: "Sign In", path: "/signin", pro: false },
  //     { name: "Sign Up", path: "/signup", pro: false },
  //   ],
  // },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isProjectsRoute = pathname.startsWith("/projects");

  const defaultItems: NavItem[] = [
    {
      icon: <GridIcon />,
      name: "Dashboard",
      subItems: [{ name: "Projects", path: "/", draft: false }],
    },
  ];

  const ProjectsItems: NavItem[] = [
    {
      icon: <PageIcon />,
      name: "overview",
      path: `/projects`,
    },
    {
      icon: <UserCircleIcon />,
      name: "Participants",
      subItems: [
        {
          name: "Overview",
          path: `/projects/participants`,
          draft: true,
        },
        {
          name: "Exhibitors",
          path: `/projects/exhibitors`,
          draft: false,
        },
        {
          name: "Media Partners",
          path: `/projects/media`,
          draft: false,
        },
        {
          name: "Supporting Partners",
          path: `/projects/supporting`,
          draft: false,
        },
        {
          name: "Sponsors",
          path: `/projects/sponsors`,
          draft: false,
        },
      ],
    },
    {
      icon: <ListIcon />,
      name: "Conference",
      subItems: [
        {
          name: "Speakers",
          path: `/projects/speakers`,
        },
        {
          name: "Agenda",
          path: `/projects/agenda`,
          draft: true,
        },
      ],
    },
    {
      icon: <PieChartIcon />,
      name: "Marketing",
      subItems: [
        {
          name: "Overview",
          path: `/projects/marketing`,
        },
        {
          name: "Leads",
          subItems: [
            { name: "All Leads", path: "/projects/marketing/leads" },
            { name: "Website (UTM)", path: "/projects/marketing/leads?source=WEBSITE_UTM" },
            { name: "Manual", path: "/projects/marketing/leads?source=MANUAL" },
            { name: "Excel Bulk", path: "/projects/marketing/leads?source=EXCEL_BULK" },
          ],
        },
        {
          name: "Pass Registrations",
          path: "/projects/marketing/pass-registrations",
        },
        {
          name: "Sales Team",
          path: `/projects/marketing/sales-team`,
          new: true,
        },
        {
          name: "Sales Performance",
          path: `/projects/marketing/sales-performance`,
          new: true,
        },
        {
          name: "UTM Builder",
          path: `/projects/marketing/utm`,
        },
      ],
    },
  ];

  const navItems = isProjectsRoute ? ProjectsItems : defaultItems;

  const renderMenuItems = (
    navItems: NavItem[],
    menuType: "main" | "others"
  ) => (
    <ul className="flex flex-col gap-4">
      {navItems.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group  ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } cursor-pointer ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              }`}
            >
              <span
                className={` ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className={`menu-item-text`}>{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200  ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                href={nav.path}
                className={`menu-item group ${
                  isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`${
                    isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className={`menu-item-text`}>{nav.name}</span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    {subItem.subItems ? (
                      <>
                        <div className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                          {subItem.name}
                        </div>
                        <ul className="ml-3 space-y-1 border-l border-gray-200 pl-3 dark:border-gray-700">
                          {subItem.subItems.map((nestedItem) => (
                            <li key={nestedItem.name}>
                              <Link
                                href={nestedItem.draft ? "#" : nestedItem.path ?? "#"}
                                className={"menu-dropdown-item " +
                                  (nestedItem.draft ? "cursor-not-allowed " : "cursor-pointer ") +
                                  (nestedItem.path && isActive(nestedItem.path)
                                    ? "menu-dropdown-item-active"
                                    : "menu-dropdown-item-inactive")}
                              >
                                {nestedItem.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : subItem.path ? (
                      <Link
                        href={subItem.draft ? "#" : subItem.path}
                        className={"menu-dropdown-item " +
                          (subItem.draft ? "cursor-not-allowed " : "cursor-pointer ") +
                          (isActive(subItem.path)
                            ? "menu-dropdown-item-active"
                            : "menu-dropdown-item-inactive")}
                      >
                        {subItem.name}
                        <span className="flex items-center gap-1 ml-auto">
                          {subItem.new && (
                            <span
                              className={"ml-auto " +
                                (subItem.draft ? "cursor-not-allowed " : "cursor-pointer ") +
                                (isActive(subItem.path)
                                  ? "menu-dropdown-badge-active"
                                  : "menu-dropdown-badge-inactive") +
                                " menu-dropdown-badge"}
                            >
                              Draft
                            </span>
                          )}
                          {subItem.draft && (
                            <span
                              className={"ml-auto " +
                                (isActive(subItem.path)
                                  ? "menu-dropdown-badge-active"
                                  : "menu-dropdown-badge-inactive") +
                                " menu-dropdown-badge"}
                            >
                              Draft
                            </span>
                          )}
                        </span>
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => path === pathname;
  const isActive = useCallback(
    (path: string) => {
      const [pathName, query] = path.split("?");
      if (pathName !== pathname) return false;
      if (!query) {
        return !(pathName === "/projects/marketing/leads" && searchParams.has("source"));
      }
      return Array.from(new URLSearchParams(query)).every(
        ([key, value]) => searchParams.get(key) === value
      );
    },
    [pathname, searchParams]
  );

  useEffect(() => {
    // Check if the current path matches any submenu item
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems && containsActivePath(nav.subItems, isActive)) {
          setOpenSubmenu({
            type: menuType as "main" | "others",
            index,
          });
          submenuMatched = true;
        }
      });
    });

    // If no submenu item matches, close the open submenu
    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [pathname, isActive]);

  useEffect(() => {
    // Set the height of the submenu items when the submenu is opened
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-2 flex shrink-0 ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link href="/" className="block leading-none">
          {isExpanded || isHovered || isMobileOpen ? (
            <BrandLogo className="h-11 w-auto max-w-[200px] object-contain object-left" priority />
          ) : (
            <BrandLogo className="mx-auto h-9 w-auto max-w-[52px] object-contain" />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <HorizontalDotsIcon />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>

            <div className="">
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Others"
                ) : (
                  <HorizontalDotsIcon />
                )}
              </h2>
              {renderMenuItems(othersItems, "others")}
            </div>
          </div>
        </nav>
        {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null}
      </div>
    </aside>
  );
};

export default AppSidebar;
