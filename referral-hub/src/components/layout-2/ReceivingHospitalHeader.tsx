"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetCurrentUserQuery } from "@/features/auth/authApi";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggler";
export function ReceivingHospitalHeader() {
  const { data: user, isLoading } = useGetCurrentUserQuery();

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-6 shadow-sm">
      <div className="flex-1" />

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 pl-6 border-l">
          <div className="flex flex-col items-end">
            {isLoading ? (
              <>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-20 mt-1" />
              </>
            ) : (
              <>
                <p className="text-sm font-semibold leading-none">
                  {user ? `${user.first_name} ${user.last_name}` : "Guest User"}
                </p>
                <p className="text-xs text-muted-foreground mt-1 capitalize">
                  {user?.role.replace("_", " ") || "No Role"}
                </p>
              </>
            )}
          </div>
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage
              src={user?.profile_image_url || undefined}
              alt={user ? `${user.first_name} ${user.last_name}` : "User"}
            />
            <AvatarFallback className="bg-primary/10 text-primary">
              {isLoading
                ? "..."
                : getInitials(user?.first_name, user?.last_name) || "U"}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
