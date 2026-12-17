"use client";
import { RouteMark } from "@/components/brand/RouteMark";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  LayoutDashboard,
  FilePlus,
  FileText,
  ListChecks,
  Users,
  BarChart3,
  ClipboardList,
  CalendarCheck,
  ArrowLeftRight,
  History,
  Bell,
  LogOut,
  Settings,
  MessageSquare,
  ChevronRight,
  Activity,
  Sliders,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/store/hooks";
import {
  useLogoutMutation,
  useGetCurrentUserQuery,
} from "@/features/auth/authApi";
import { useGetHospitalByIdQuery } from "@/features/hospitals/hospitalsApi";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  items?: { title: string; url: string }[];
}

const NAV_BY_ROLE = {
  referring_doctor: [
    { title: "Dashboard", url: "/referring-doctor", icon: LayoutDashboard },
    {
      title: "My Referrals",
      url: "/referring-doctor/myReferral",
      icon: FileText,
    },
    {
      title: "Assigned (Treating)",
      url: "/referring-doctor/assigned",
      icon: ListChecks,
    },
    {
      title: "New Referral",
      url: "/referring-doctor/newReferral",
      icon: FilePlus,
    },
    {
      title: "Referral Review",
      url: "/referring-doctor/review",
      icon: FilePlus,
    },
    {
      title: "Notifications",
      url: "/referring-doctor/notifications",
      icon: Bell,
    },
    {
      title: "Messages",
      url: "/referring-doctor/messages",
      icon: MessageSquare,
    },
  ],
  hospital_admin: [
    { title: "Dashboard", url: "/hospital-admin", icon: LayoutDashboard },
    {
      title: "Staff Management",
      url: "/hospital-admin/staff-management",
      icon: ClipboardList,
    },
    {
      title: "Departments",
      url: "/hospital-admin/departments",
      icon: Users,
    },
    {
      title: "Referrals",
      url: "/hospital-admin/referrals",
      icon: ArrowLeftRight,
    },
    {
      title: "Referral Logs",
      url: "/hospital-admin/referral-logs",
      icon: FileText,
    },
    {
      title: "Activity Logs",
      url: "/hospital-admin/activity-logs",
      icon: ListChecks,
    },
    {
      title: "Hospital Profile",
      url: "/hospital-admin/hospital-profile",
      icon: Settings,
    },
    {
      title: "Notifications",
      url: "/hospital-admin/notifications",
      icon: Bell,
    },
    {
      title: "Messages",
      url: "/hospital-admin/messages",
      icon: MessageSquare,
    },
  ],
  liaison_officer: [
    { title: "Dashboard", url: "/liaison-officer", icon: LayoutDashboard },
    {
      title: "Referrals",
      url: "/liaison-officer/referrals",
      icon: ArrowLeftRight,
      items: [
        { title: "Approved", url: "/liaison-officer/referrals/approved" },
        { title: "Rejected", url: "/liaison-officer/referrals/rejected" },
      ],
    },
    { title: "Reports", url: "/liaison-officer/report", icon: Users },
    {
      title: "Notifications",
      url: "/liaison-officer/notifications",
      icon: Bell,
    },
    {
      title: "Messages",
      url: "/liaison-officer/messages",
      icon: MessageSquare,
    },
  ],
  receptionist: [
    { title: "Dashboard", url: "/receptionist", icon: LayoutDashboard },
    {
      title: "Scheduled Patients",
      url: "/receptionist/scheduled-patients",
      icon: CalendarCheck,
    },
    {
      title: "Notifications",
      url: "/receptionist/notifications",
      icon: Bell,
    },
    {
      title: "Messages",
      url: "/receptionist/messages",
      icon: MessageSquare,
    },
  ],
  dept_head: [
    { title: "Dashboard", url: "/department-head", icon: LayoutDashboard },
    {
      title: "Triage Queue",
      url: "/department-head/triage-queue",
      icon: ClipboardList,
    },
    {
      title: "Schedule",
      url: "/department-head/schedule",
      icon: CalendarCheck,
      items: [
        { title: "Daily Schedule", url: "/department-head/schedule" },
        { title: "Run Batch Schedule", url: "/department-head/schedule/batch" },
        { title: "Patients of the Day", url: "/department-head/schedule/patients" },
      ],
    },
    {
      title: "Capacity",
      url: "/department-head/capacity",
      icon: Sliders,
      items: [
        { title: "Calendar", url: "/department-head/capacity" },
        { title: "Overrides", url: "/department-head/capacity/overrides" },
        { title: "Settings", url: "/department-head/capacity/settings" },
      ],
    },
    {
      title: "Notifications",
      url: "/department-head/notifications",
      icon: Bell,
    },
    {
      title: "Messages",
      url: "/department-head/messages",
      icon: MessageSquare,
    },
  ],
  moh_analyst: [
    { title: "Dashboard", url: "/analytics", icon: LayoutDashboard },
    {
      title: "Regional Analytics",
      url: "/analytics/regional",
      icon: Users,
    },
    {
      title: "Trends Analysis",
      url: "/analytics/trends",
      icon: BarChart3,
    },
    {
      title: "Reports",
      url: "/analytics/reports",
      icon: FileText,
    },
  ],
  receiving_specialist: [
    {
      title: "Dashboard",
      url: "/receiving-specialist",
      icon: LayoutDashboard,
    },
    {
      title: "Incoming Referrals",
      url: "/receiving-specialist/referrals",
      icon: FileText,
    },
    {
      title: "Triage Queue",
      url: "/receiving-specialist/traige-queue",
      icon: ClipboardList,
    },
    {
      title: "Archive",
      url: "/receiving-specialist/archive",
      icon: History,
    },
    {
      title: "Notifications",
      url: "/receiving-specialist/notifications",
      icon: Bell,
    },
    {
      title: "Messages",
      url: "/receiving-specialist/messages",
      icon: MessageSquare,
    },
  ],
};

type RoleKey = keyof typeof NAV_BY_ROLE;

const ROLE_MAP: Record<string, RoleKey> = {
  REFERRING_DOCTOR: "referring_doctor",
  HOSPITAL_ADMIN: "hospital_admin",
  LIAISON_OFFICER: "liaison_officer",
  RECEPTIONIST: "receptionist",
  DEPT_HEAD: "dept_head",
  MOH_ANALYST: "moh_analyst",
  RECEIVING_SPECIALIST: "receiving_specialist",
};

const ROLE_LABEL: Record<RoleKey, string> = {
  referring_doctor: "Referring doctor",
  hospital_admin: "Hospital admin",
  liaison_officer: "Liaison officer",
  receptionist: "Receptionist",
  dept_head: "Department head",
  moh_analyst: "Ministry analyst",
  receiving_specialist: "Receiving specialist",
};

const PROFILE_PATH_BY_ROLE: Record<RoleKey, string> = {
  referring_doctor: "/referring-doctor/profile",
  hospital_admin: "/hospital-admin/profile",
  liaison_officer: "/liaison-officer/profile",
  receptionist: "/receptionist/profile",
  dept_head: "/department-head/profile",
  moh_analyst: "/analytics/profile",
  receiving_specialist: "/receiving-specialist/profile",
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutApi] = useLogoutMutation();
  const { data: userProfile, isLoading: isUserLoading } =
    useGetCurrentUserQuery();

  const reduxRole = useAppSelector((state) => state.auth.user?.role);
  const rawRole = reduxRole || userProfile?.role;
  const role = rawRole
    ? ROLE_MAP[rawRole.toUpperCase()] || ROLE_MAP[rawRole]
    : undefined;
  const menuItems = (role ? NAV_BY_ROLE[role] : []) as NavItem[];
  const profilePath = role
    ? PROFILE_PATH_BY_ROLE[role]
    : "";
  const { data: hospital, isLoading: isHospitalLoading } =
    useGetHospitalByIdQuery(userProfile?.hospital_id ?? "", {
      skip: !userProfile?.hospital_id,
    });

  const handleLogout = async () => {
    try {
      await logoutApi().unwrap();
      router.push("/login");
    } catch (err) {
      console.error("Failed to log out", err);
    }
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="gap-4">
        <SidebarHeader className="pt-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          >
            <RouteMark className="h-4 w-10 shrink-0 text-primary" />
            <span className="text-lg font-bold text-foreground group-data-[collapsible=icon]:hidden">
              Referral Hub
            </span>
          </Link>

          <Link
            href={profilePath || "#"}
            className="flex items-center gap-3 rounded-xl px-2 py-2 ring-1 ring-border transition-colors hover:bg-background group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:ring-0"
          >
            <Avatar className="h-9 w-9 shrink-0">
              {userProfile?.profile_image_url && (
                <AvatarImage src={userProfile.profile_image_url} alt="" className="object-cover object-center" />
              )}
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {userProfile ? `${userProfile.first_name?.[0] ?? ""}${userProfile.last_name?.[0] ?? ""}` : ""}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              {isUserLoading ? (
                <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              ) : (
                <p className="truncate text-sm font-semibold text-foreground">
                  {userProfile ? `${userProfile.first_name} ${userProfile.last_name}` : "Signed in"}
                </p>
              )}
              <p className="truncate text-xs text-muted-foreground">
                {role ? ROLE_LABEL[role] : ""}
                {role === "moh_analyst"
                  ? ", Ministry of Health"
                  : isHospitalLoading
                    ? ""
                    : hospital?.name
                      ? `, ${hospital.name}`
                      : ""}
              </p>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {(() => {
                // Pre-compute the longest matching pathname so only the
                // most specific route lights up. Parents stay open when
                // any of their children match (prefix match handles deep
                // routes like `/triage-queue/<id>`).
                const matches = (url: string): boolean =>
                  pathname === url || pathname.startsWith(url + "/");
                const allUrls: string[] = [];
                for (const item of menuItems) {
                  allUrls.push(item.url);
                  if (item.items) for (const s of item.items) allUrls.push(s.url);
                }
                const bestMatch = allUrls
                  .filter(matches)
                  .sort((a, b) => b.length - a.length)[0];

                return menuItems.map((item) => {
                  const Icon = item.icon;
                  const isItselfBest = item.url === bestMatch;
                  const hasChildMatch = Boolean(
                    item.items?.some((s) => matches(s.url)),
                  );
                  const isExpanded = isItselfBest || hasChildMatch;

                if (item.items && item.items.length > 0) {
                  return (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={isExpanded}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            tooltip={item.title}
                            isActive={isItselfBest}
                            onClick={() => router.push(item.url)}
                            className={`group-data-[collapsible=icon]:justify-center ${
                              isItselfBest || hasChildMatch
                                ? "bg-primary/10 text-primary font-semibold border-l-primary border-l-[3px] rounded-l-md"
                                : "text-sidebar-foreground"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span className="group-data-[collapsible=icon]:hidden">
                              {item.title}
                            </span>
                            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => {
                              const isSubItemActive = subItem.url === bestMatch;

                              return (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={isSubItemActive}
                                    className={`group-data-[collapsible=icon]:justify-center ${
                                      isSubItemActive
                                        ? "bg-primary/10 text-primary font-semibold border-l-primary border-l-[3px] rounded-l-md"
                                        : ""
                                    }`}
                                  >
                                    <Link href={subItem.url} className="w-full">
                                      <span className="group-data-[collapsible=icon]:hidden">
                                        {subItem.title}
                                      </span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isItselfBest}
                      className={`group-data-[collapsible=icon]:justify-center
                        ${
                          isItselfBest
                            ? "bg-primary/10 text-primary font-semibold border-l-primary border-l-[3px] rounded-l-md"
                            : "text-sidebar-foreground"
                        }
                        `}
                    >
                      <Link href={item.url}>
                        <Icon className="h-4 w-4" />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
                });
              })()}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="mt-auto pb-4">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Profile Settings"
              className="group-data-[collapsible=icon]:justify-center"
            >
              <Link href={profilePath}>
                <Settings className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden ">
                  Profile Settings
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Sign Out"
              className="group-data-[collapsible=icon]:justify-center"
            >
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden">
                  Sign Out
                </span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
