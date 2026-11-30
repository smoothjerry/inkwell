import { type CSSProperties, Suspense, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { EditorPane, subscribeToSessionWrites, WordCountStatus } from "@/features/editor";
import { EXPORT_COMMANDS, ExportDialog } from "@/features/export";
import { CommandPalette, LibrarySidebar, useLibraryStore } from "@/features/library";
import { OnboardingDialog } from "@/features/onboarding";
import {
  PAGE_COUNT_COMMANDS,
  PageCountStatus,
  PageCountsDialog,
  PagedView,
  usePageCount,
  ZoomStatus,
} from "@/features/pages";
import { SettingsView } from "@/features/settings";
import {
  StatsView,
  StreakBadge,
  TodayRing,
  useProgressStore,
  WeekProgress,
  ZenProgressLine,
} from "@/features/stats";
import { closeStaleSessions } from "@/lib/db";
import { cn } from "@/lib/utils";
import { type StatusItem, useSettingsStore } from "@/stores/settings-store";
import { useUpdateStore } from "@/stores/update-store";
import { useViewStore } from "@/stores/view-store";
import { runBackup } from "./run-backup";
import { SidebarNav } from "./sidebar-nav";
import { SidebarResizer } from "./sidebar-resizer";
import { StatusBarMenu } from "./status-bar-menu";
import { UpdateSettings } from "./update-settings";
import { useCloseFlush } from "./use-close-flush";
import { useMenuChecks } from "./use-menu-checks";
import { useMenuEvents } from "./use-menu-events";
import { useTheme } from "./use-theme";
import { RELAUNCH_COMMAND, useUpdateNotice } from "./use-update-notice";
import { useZenEscape } from "./use-zen-escape";

/** How long after start-up the backup check runs. */
const BACKUP_DELAY_MS = 5000;

/** Application shell: library sidebar, editor canvas, and status bar. */
export function App() {
  useTheme();
  useCloseFlush();
  const theme = useSettingsStore((state) => state.theme);
  const view = useViewStore((state) => state.view);
  const isZen = useViewStore((state) => state.isZen);
  const isPaged = useSettingsStore((state) => state.pagedView);
  const isSidebarCollapsed = useSettingsStore((state) => state.sidebarCollapsed);
  const showStatusBar = useSettingsStore((state) => state.showStatusBar);
  const hiddenStatusItems = useSettingsStore((state) => state.hiddenStatusItems);
  const shows = (item: StatusItem) => !hiddenStatusItems.includes(item);
  const savedSidebarWidth = useSettingsStore((state) => state.sidebarWidth);
  // The width while the edge is being dragged; it is saved when the drag ends.
  const [draftSidebarWidth, setDraftSidebarWidth] = useState<number | null>(null);
  const sidebarWidth = draftSidebarWidth ?? savedSidebarWidth;
  const shellStyle = { "--sidebar-width": `${sidebarWidth}px` } as CSSProperties;
  useZenEscape();
  useMenuEvents();
  useMenuChecks();
  useUpdateNotice();
  usePageCount();
  const isUpdateWaiting = useUpdateStore((state) => state.waitingToken !== null);

  useEffect(() => {
    void useLibraryStore.getState().load();
    closeStaleSessions().catch((error: unknown) => console.error(error));
    // Progress needs the goal settings, so it loads after them.
    void useSettingsStore
      .getState()
      .load()
      .then(() => useProgressStore.getState().refresh());

    // Back up once the app has settled, so start-up is not slowed (DESIGN_SPEC §4.3).
    const backupTimer = setTimeout(() => {
      runBackup().catch((error: unknown) => console.error("Backup failed:", error));
    }, BACKUP_DELAY_MS);

    // Recompute progress whenever the session's words are saved.
    const stopProgress = subscribeToSessionWrites(() => void useProgressStore.getState().refresh());
    return () => {
      clearTimeout(backupTimer);
      stopProgress();
    };
  }, []);

  return (
    <div
      className={cn(
        "grid h-full",
        isZen
          ? "grid-cols-1 grid-rows-1"
          : [
              isSidebarCollapsed
                ? "grid-cols-[minmax(0,1fr)]"
                : "grid-cols-[var(--sidebar-width)_minmax(0,1fr)]",
              // The status bar's row closes to slide it out (DESIGN_SPEC §7.1).
              showStatusBar
                ? "grid-rows-[minmax(0,1fr)_var(--status-bar-height)]"
                : "grid-rows-[minmax(0,1fr)_0px]",
              "transition-[grid-template-rows] duration-150 ease-out motion-reduce:transition-none",
            ],
      )}
      style={shellStyle}
    >
      {/* `contents` keeps the sidebar a direct grid item outside zen mode. */}
      <div
        className={isZen ? "zen-edge zen-edge-left" : isSidebarCollapsed ? "hidden" : "contents"}
      >
        <LibrarySidebar footer={<SidebarNav />} />
      </div>

      <main className="relative flex min-h-0 min-w-0 flex-col bg-background">
        {!isZen && !isSidebarCollapsed && (
          <SidebarResizer
            width={sidebarWidth}
            onResize={setDraftSidebarWidth}
            onCommit={(width) => {
              setDraftSidebarWidth(null);
              if (width !== savedSidebarWidth) {
                useSettingsStore.getState().update({ sidebarWidth: width });
              }
            }}
          />
        )}
        <div className="h-10 shrink-0" data-tauri-drag-region />
        {view === "editor" && (
          <Suspense fallback={null}>
            <EditorPane />
          </Suspense>
        )}
        {view === "settings" && <SettingsView updates={<UpdateSettings />} />}
        {view === "stats" && (
          <Suspense fallback={null}>
            <StatsView />
          </Suspense>
        )}
      </main>

      <StatusBarMenu>
        <footer
          inert={!isZen && !showStatusBar}
          className={cn(
            // Its own height, so a closing row slides it below the window's edge.
            "flex h-(--status-bar-height) items-center gap-1 self-start border-t bg-background px-2",
            isZen ? "zen-edge zen-edge-bottom" : !isSidebarCollapsed && "col-span-2",
          )}
        >
          {shows("weeklyGoal") && <WeekProgress />}
          {shows("streak") && <StreakBadge />}
          {shows("today") && <TodayRing />}
          <div className="ml-auto flex items-center">
            {shows("pageCount") && <PageCountStatus />}
            {shows("wordCount") && <WordCountStatus />}
            {shows("zoom") && <ZoomStatus />}
          </div>
        </footer>
      </StatusBarMenu>

      {isZen && <ZenProgressLine />}
      <CommandPalette
        extraCommands={[
          ...EXPORT_COMMANDS,
          ...PAGE_COUNT_COMMANDS,
          ...(isUpdateWaiting ? [RELAUNCH_COMMAND] : []),
        ]}
      />
      <ExportDialog />
      <PageCountsDialog />
      {isPaged && view === "editor" && (
        <Suspense fallback={null}>
          <PagedView />
        </Suspense>
      )}
      <OnboardingDialog />
      <Toaster theme={theme} position="bottom-right" />
    </div>
  );
}
