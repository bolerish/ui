---
"@bolerish/ui": patch
---

NavigationMenuLink now gets its height from the control size scale, so links inside `NavigationMenuContent` grow and shrink with the density setting like DropdownMenu items. Links keep a 36px minimum height at the default density and use the same horizontal padding as menu items.
