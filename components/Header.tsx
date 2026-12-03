"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightStartOnRectangleIcon,
  Bars3Icon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  TruckIcon,
} from "@/components/icons/heroicons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { navSections } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth/auth-context";
import { CRM_STANDARD_USER_PATHS, getRoleLabel, isCrmAdmin } from "@/lib/auth/roles";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  onMenuToggle: () => void;
  showMenuButton?: boolean;
}

const pageTitles: Record<string, string> = {
  "/chat": "Chat",
  "/comandos": "Comandos",
  "/ventas": "Ventas",
  "/contacto": "Contacto",
  "/conexiones": "Conexiones",
  "/configuracion": "Configuracion",
  "/etiquetas": "Etiquetas",
  "/reportes": "Reportes",
  "/empresa": "Empresa",
};

export function Header({ onMenuToggle, showMenuButton = true }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { user, logout } = useAuth();
  const userIsAdmin = isCrmAdmin(user?.rol);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen((current) => !current);
      }

      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setSearchQuery("");
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const modalFilteredSections = useMemo(
    () =>
      navSections
        .map((section) => ({
          ...section,
          items: section.items.filter((item) => {
            if (!userIsAdmin && !CRM_STANDARD_USER_PATHS.includes(item.href as (typeof CRM_STANDARD_USER_PATHS)[number])) return false;
            if (!searchQuery.trim()) return true;

            const query = searchQuery.toLowerCase();
            return (
              item.label.toLowerCase().includes(query) ||
              item.href.toLowerCase().includes(query) ||
              section.subtitle.toLowerCase().includes(query)
            );
          }),
        }))
        .filter((section) => section.items.length > 0),
    [searchQuery, userIsAdmin],
  );

  const totalModules = navSections
    .flatMap((section) => section.items)
    .filter((item) => userIsAdmin || CRM_STANDARD_USER_PATHS.includes(item.href as (typeof CRM_STANDARD_USER_PATHS)[number])).length;
  const title = pageTitles[pathname] ?? "Panel";
  const sectionLabel = pathname.startsWith("/reportes") ? "Reportes" : "CRM";

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  const userName = [user?.nombre, user?.apellido].filter(Boolean).join(" ") || "Usuario CRM";
  const userEmail = user?.correo ?? "Sesion activa";
  const roleLabel = getRoleLabel(user?.rol);
  const showChatAreaSelector = pathname === "/chat" && userIsAdmin;
  const chatArea = searchParams.get("area") === "shipping" ? "shipping" : "sales";
  const nameParts = userName.split(" ");
  const firstName = nameParts[0] ?? "";
  const lastName = nameParts.slice(1).join(" ") || (firstName.charAt(1) ?? "");

  const changeChatArea = (area: "sales" | "shipping") => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("conversationId");
    if (area === "shipping") params.set("area", "shipping");
    else params.delete("area");
    const query = params.toString();
    router.replace(`/chat${query ? `?${query}` : ""}`, { scroll: false });
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[oklch(0.13_0_0/.95)]">
        <div className="flex h-16 items-center justify-between gap-2 px-2 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {showMenuButton && (
              <button
                onClick={onMenuToggle}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
                aria-label="Abrir menu"
              >
                <Bars3Icon className="h-5 w-5" />
              </button>
            )}

            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden shrink-0 rounded-md bg-brand-surface px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-widest text-brand-ink sm:inline-flex dark:bg-brand/10 dark:text-brand-ink">
                {sectionLabel}
              </span>
              <span className="hidden h-4 w-px bg-stone-200 sm:block dark:bg-white/10" />
              <h1 className="truncate text-[15px] font-semibold text-stone-900 dark:text-white">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {showChatAreaSelector && (
              <div
                className="mr-0.5 grid w-[148px] shrink-0 grid-cols-2 rounded-xl border border-stone-200 bg-stone-100 p-1 sm:w-[190px] dark:border-white/10 dark:bg-white/5"
                aria-label="Area del chat"
              >
                <button
                  type="button"
                  aria-pressed={chatArea === "sales"}
                  onClick={() => changeChatArea("sales")}
                  className={`flex h-8 items-center justify-center gap-1 rounded-lg text-[11px] font-bold transition sm:gap-1.5 sm:text-xs ${
                    chatArea === "sales"
                      ? "bg-white text-stone-900 shadow-sm dark:bg-white/10 dark:text-white"
                      : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
                  }`}
                >
                  <ChatBubbleLeftRightIcon className="h-3.5 w-3.5 shrink-0" />
                  Ventas
                </button>
                <button
                  type="button"
                  aria-pressed={chatArea === "shipping"}
                  onClick={() => changeChatArea("shipping")}
                  className={`flex h-8 items-center justify-center gap-1 rounded-lg text-[11px] font-bold transition sm:gap-1.5 sm:text-xs ${
                    chatArea === "shipping"
                      ? "bg-white text-emerald-700 shadow-sm dark:bg-white/10 dark:text-emerald-300"
                      : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
                  }`}
                >
                  <TruckIcon className="h-3.5 w-3.5 shrink-0" />
                  Envios
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="hidden items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm text-stone-400 transition-colors hover:border-stone-300 hover:bg-white hover:text-stone-600 lg:flex dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-stone-300"
            >
              <MagnifyingGlassIcon className="h-4 w-4 shrink-0" />
              <span className="w-64 text-left text-xs">Buscar modulo...</span>
              <span className="rounded border border-stone-200 bg-white px-1 py-0.5 text-[10px] font-medium text-stone-400 dark:border-white/10 dark:bg-white/5">
                Ctrl K
              </span>
            </button>

            <ThemeToggle
              variant="ghost"
              size="icon-sm"
              className="h-9 w-9 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white"
            />

            <span className="mx-0.5 hidden h-5 w-px bg-stone-200 sm:block dark:bg-white/10" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="group flex items-center gap-2.5 rounded-xl px-1.5 py-1 outline-none ring-brand-accent/40 transition-colors hover:bg-stone-100 focus-visible:ring-2 dark:hover:bg-white/10"
                  aria-label="Menu de usuario"
                >
                  <div className="relative shrink-0">
                    <UserAvatar
                      nombre={firstName}
                      apellido={lastName}
                      className="h-8 w-8 ring-2 ring-stone-200 transition-all group-hover:ring-stone-300 dark:ring-white/10 dark:group-hover:ring-white/20"
                      fallbackClassName="bg-gradient-to-br from-stone-500 to-stone-700 text-white"
                      textClassName="text-[11px] font-bold"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[oklch(0.13_0_0)]" />
                  </div>
                  <div className="hidden min-w-0 max-w-[140px] text-left leading-none sm:block">
                    <p className="truncate text-[13px] font-semibold text-stone-900 dark:text-white">
                      {userName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-brand-ink dark:text-brand-ink">
                      {userEmail}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64 overflow-hidden p-0"
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-3 bg-gradient-to-br from-stone-50 to-brand-surface-2/40 p-4 dark:from-white/[0.03] dark:to-brand-hover/5">
                    <div className="relative shrink-0">
                      <UserAvatar
                        nombre={firstName}
                        apellido={lastName}
                        className="h-11 w-11 ring-2 ring-stone-200 dark:ring-white/10"
                        fallbackClassName="bg-gradient-to-br from-stone-500 to-stone-700 text-white"
                        textClassName="text-xs font-bold"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-[hsl(var(--popover))]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-stone-900 dark:text-white">
                        {userName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {userEmail}
                      </p>
                      <span className="mt-1.5 inline-flex items-center rounded-full bg-brand-surface px-2 py-0.5 text-[10px] font-semibold leading-none text-brand-ink dark:bg-brand/15 dark:text-brand-ink">
                        {roleLabel}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className="my-0" />

                <div className="p-1">
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm text-rose-600 focus:bg-rose-50 focus:text-rose-700 dark:text-rose-400 dark:focus:bg-rose-500/10 dark:focus:text-rose-300"
                  >
                    <ArrowRightStartOnRectangleIcon className="h-4 w-4 shrink-0" />
                    <span>Cerrar sesion</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {isSearchOpen && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center px-4 pt-20">
          <div
            className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
            onClick={closeSearch}
          />

          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.18)] dark:border-stone-700/80 dark:bg-stone-900 dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <div className="flex items-center gap-3 border-b border-stone-100 px-4 py-3.5 dark:border-stone-700/60">
              <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-stone-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Buscar modulo o pagina..."
                className="flex-1 bg-transparent text-sm text-stone-800 placeholder:text-stone-400 outline-none dark:text-stone-100 dark:placeholder:text-stone-500"
              />
              <button
                type="button"
                onClick={closeSearch}
                className="rounded-md border border-stone-200 px-1.5 py-0.5 text-[10px] font-medium text-stone-400 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto py-2">
              {modalFilteredSections.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-stone-400">
                  Sin resultados para &quot;{searchQuery}&quot;
                </p>
              ) : (
                modalFilteredSections.map((section) => (
                  <div key={section.subtitle} className="mb-1">
                    <p className="px-4 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500">
                      {section.subtitle}
                    </p>
                    {section.items.map((item) => {
                      const active =
                        pathname === item.href ||
                        (item.href !== "/chat" && pathname.startsWith(`${item.href}/`));
                      const Icon = active ? item.iconActive : item.icon;

                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => {
                            closeSearch();
                            router.push(item.href);
                          }}
                          className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-stone-50 dark:hover:bg-stone-800 ${
                            active
                              ? "text-brand-ink dark:text-brand-ink"
                              : "text-stone-700 dark:text-stone-300"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-brand-ink dark:text-brand-ink" : "text-stone-400"
                            }`}
                          />
                          <span className="flex-1 text-left">{item.label}</span>
                          {active && (
                            <span className="rounded-full bg-brand-surface px-2 py-0.5 text-[10px] font-medium text-brand-ink dark:bg-brand/20 dark:text-brand-ink">
                              Activo
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-stone-100 px-4 py-2.5 text-[11px] text-stone-400 dark:border-stone-700/60 dark:text-stone-500">
              {totalModules} modulos disponibles - Ctrl K para abrir/cerrar
            </div>
          </div>
        </div>
      )}
    </>
  );
}
