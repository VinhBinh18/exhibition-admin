type PageRoutesItemType = {
  title: string;
  href?: string;
  icon?: string;
  isComing?: boolean;
  isNew?: boolean;
  newTab?: boolean;
  items: PageRoutesItemType[];
};

export const page_routes: PageRoutesItemType[] = [
  {
    title: "dashboard",
    items: [
      {
        title: "welcome",
        href: "/dashboard/default",
        icon: "PackageCheck",
        items: []
      },
    ]
  },
  {
    title: "records",
    items: [
      { title: "clients", href: "/dashboard/clients", icon: "Users", items: [] },
      { title: "events", href: "/dashboard/events", icon: "CalendarDays", items: [] },
    ]
  },
];
