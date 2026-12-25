import {
  BookOpenTextIcon,
  LayersIcon,
  ListChecksIcon,
  MessageSquareTextIcon,
  MessagesSquareIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const chatNavItem: NavItem = {
  href: "/",
  label: "Chat",
  icon: MessageSquareTextIcon,
};

export const libraryNavItems: NavItem[] = [
  { href: "/conversations", label: "Conversations", icon: MessagesSquareIcon },
  { href: "/guides", label: "Study guides", icon: BookOpenTextIcon },
  { href: "/flashcards", label: "Flashcards", icon: LayersIcon },
  { href: "/quizzes", label: "Mini-quizzes", icon: ListChecksIcon },
];

export const appNavItems: NavItem[] = [chatNavItem, ...libraryNavItems];

export function isNavItemActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
