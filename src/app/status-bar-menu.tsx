import type { ReactNode } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { STATUS_ITEMS, type StatusItem, useSettingsStore } from "@/stores/settings-store";

const LABELS: Record<StatusItem, string> = {
  weeklyGoal: "Weekly Goal",
  streak: "Streak",
  today: "Today",
  pageCount: "Page Count",
  wordCount: "Word Count",
  zoom: "Zoom",
};

type StatusBarMenuProps = {
  /** The status bar, which opens the menu on right-click. */
  children: ReactNode;
};

/**
 * The status bar's context menu (DESIGN_SPEC §7.1): a check item for each of
 * its items, and Hide Status Bar. The check items keep the menu open, so
 * several can be changed at once.
 */
export function StatusBarMenu({ children }: StatusBarMenuProps) {
  const hidden = useSettingsStore((state) => state.hiddenStatusItems);
  const update = useSettingsStore((state) => state.update);

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-44">
        {STATUS_ITEMS.map((item) => (
          <ContextMenuCheckboxItem
            key={item}
            checked={!hidden.includes(item)}
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) =>
              update({
                hiddenStatusItems: checked
                  ? hidden.filter((other) => other !== item)
                  : [...hidden, item],
              })
            }
          >
            {LABELS[item]}
          </ContextMenuCheckboxItem>
        ))}
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => update({ showStatusBar: false })}>
          Hide Status Bar
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
