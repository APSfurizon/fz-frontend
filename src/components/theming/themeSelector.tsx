"use client";
import { cn } from "cn";
import { Computer, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { JSX } from "react/jsx-runtime";
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../common";

export type Theme = "light" | "dark" | "system";
type ThemeEntry = { theme: Theme; description: string; icon: JSX.Element };

export default function ThemeSelector({ className }: Readonly<{ className?: string }>) {
  const { setTheme } = useTheme();
  const t = useTranslations();

  const entries: ThemeEntry[] = [
    { theme: "light", description: t("components.theming.theme_selector.themes.light"), icon: <Sun /> },
    { theme: "dark", description: t("components.theming.theme_selector.themes.dark"), icon: <Moon /> },
    { theme: "system", description: t("components.theming.theme_selector.themes.system"), icon: <Computer /> },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuGroup>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" className={cn(className)} size="icon" title={t("components.theming.theme_selector.title")} />
          }
        >
          <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          <span className="sr-only">Toggle theme</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {entries.map((entry, index) => (
            <DropdownMenuItem key={index} onClick={() => setTheme(entry.theme)}>
              {entry.icon}
              {entry.description}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenuGroup>
    </DropdownMenu>
  );
}
