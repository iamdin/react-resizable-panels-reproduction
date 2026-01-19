import { useRef } from "react";
import {
  Panel,
  Group,
  Separator,
  usePanelRef,
  useGroupRef,
} from "react-resizable-panels";
import { Button } from "@/components/ui/button";

const DEFAULT_EXPAND_SIZE = 20;
const PANEL_2_MIN_SIZE = 300;
const PANEL_3_MIN_SIZE = 300;

export function App() {
  const groupRef = useGroupRef();
  const leftPanelRef = usePanelRef();
  const panel3Ref = usePanelRef();
  const rightPanelRef = usePanelRef();

  // 记住折叠前的宽度
  const panel3SizeRef = useRef(DEFAULT_EXPAND_SIZE);
  const panel4SizeRef = useRef(DEFAULT_EXPAND_SIZE);
  // 记住 Panel 4 展开时从 Panel 3 借了多少
  const borrowedFromPanel3Ref = useRef(0);

  const toggleLeftPanel = () => {
    const panel = leftPanelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) {
      panel.expand();
    } else {
      panel.collapse();
    }
  };

  const togglePanel3 = () => {
    const panel = panel3Ref.current;
    const group = groupRef.current;
    if (!panel || !group) return;

    const currentLayout = group.getLayout();

    if (panel.isCollapsed() || currentLayout["panel-3"] === 0) {
      // 展开 Panel 3：只从 Panel 2 借空间
      const expandSize = panel3SizeRef.current;
      const newLayout = {
        ...currentLayout,
        "panel-2": currentLayout["panel-2"] - expandSize,
        "panel-3": expandSize,
      };
      group.setLayout(newLayout);
    } else {
      // 折叠前保存当前宽度
      panel3SizeRef.current = currentLayout["panel-3"];
      // 折叠 Panel 3：空间全部还给 Panel 2
      const newLayout = {
        ...currentLayout,
        "panel-2": currentLayout["panel-2"] + currentLayout["panel-3"],
        "panel-3": 0,
      };
      group.setLayout(newLayout);
    }
  };

  const toggleRightPanel = () => {
    const panel = rightPanelRef.current;
    const group = groupRef.current;
    if (!panel || !group) return;

    const currentLayout = group.getLayout();

    if (panel.isCollapsed() || currentLayout["panel-4"] === 0) {
      // 展开 Panel 4
      const expandSize = panel4SizeRef.current;
      const panel3Size = currentLayout["panel-3"];
      const panel3Expanded = panel3Size > 0;

      let newLayout;
      let borrowedFromPanel3 = 0;

      if (panel3Expanded) {
        // Panel 2 和 Panel 3 都展开时，计算各自能借多少
        const halfSize = expandSize / 2;
        // 获取 Panel 3 的实际像素宽度来判断能借多少
        const panel3Ref_current = panel3Ref.current;
        const panel3PixelSize = panel3Ref_current?.getSize().inPixels ?? 0;
        // Panel 3 能借出的空间（保留 minSize）
        const panel3CanGive = Math.max(0, panel3PixelSize - PANEL_3_MIN_SIZE);
        // 转换为百分比（粗略估算）
        const containerWidth = panel3PixelSize / (panel3Size / 100);
        const panel3CanGivePercent = (panel3CanGive / containerWidth) * 100;

        if (panel3CanGivePercent >= halfSize) {
          // Panel 3 能借出一半，正常分配
          borrowedFromPanel3 = halfSize;
          newLayout = {
            ...currentLayout,
            "panel-2": currentLayout["panel-2"] - halfSize,
            "panel-3": panel3Size - halfSize,
            "panel-4": expandSize,
          };
        } else {
          // Panel 3 不能借出一半，借它能给的，剩余从 Panel 2 借
          borrowedFromPanel3 = panel3CanGivePercent;
          const fromPanel2 = expandSize - borrowedFromPanel3;
          newLayout = {
            ...currentLayout,
            "panel-2": currentLayout["panel-2"] - fromPanel2,
            "panel-3": panel3Size - borrowedFromPanel3,
            "panel-4": expandSize,
          };
        }
      } else {
        // 只有 Panel 2 展开，从 Panel 2 借空间
        borrowedFromPanel3 = 0;
        newLayout = {
          ...currentLayout,
          "panel-2": currentLayout["panel-2"] - expandSize,
          "panel-4": expandSize,
        };
      }

      // 记住从 Panel 3 借了多少
      borrowedFromPanel3Ref.current = borrowedFromPanel3;
      group.setLayout(newLayout);
    } else {
      // 折叠前保存当前宽度
      panel4SizeRef.current = currentLayout["panel-4"];

      // 折叠 Panel 4：归还空间（按借的比例还）
      const returnToPanel3 = borrowedFromPanel3Ref.current;
      const returnToPanel2 = currentLayout["panel-4"] - returnToPanel3;

      const newLayout = {
        ...currentLayout,
        "panel-2": currentLayout["panel-2"] + returnToPanel2,
        "panel-3": currentLayout["panel-3"] + returnToPanel3,
        "panel-4": 0,
      };

      // 重置借用记录
      borrowedFromPanel3Ref.current = 0;
      group.setLayout(newLayout);
    }
  };

  return (
    <div className="flex h-dvh w-screen flex-col">
      {/* Title Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-700 bg-zinc-900 px-2">
        <Button
          variant="ghost"
          size="sm"
          className="text-zinc-100"
          onClick={toggleLeftPanel}
        >
          Toggle Left
        </Button>
        <span className="text-sm font-medium text-zinc-100">
          Resizable Panels
        </span>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-zinc-100"
            onClick={togglePanel3}
          >
            Toggle Panel 3
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-zinc-100"
            onClick={toggleRightPanel}
          >
            Toggle Right
          </Button>
        </div>
      </div>

      {/* Panels */}
      <div className="flex flex-1">
        <Group orientation="horizontal" className="flex-1 bg-zinc-900" groupRef={groupRef}>
          <Panel
          id="panel-1"
          collapsible
          collapsedSize={0}
          defaultSize={300}
          minSize={240}
          panelRef={leftPanelRef}
        >
          <div className="flex h-full items-center justify-center bg-indigo-600 p-4 text-white">
            <span className="text-lg font-medium">Panel 1</span>
          </div>
        </Panel>
        <Separator className="w-0 relative data-[orientation=horizontal]:h-full before:absolute before:inset-y-0 before:w-1 before:left-0.5 before:bg-transparent data-[separator=hover]:before:bg-blue-500 data-[separator=active]:before:bg-blue-500 before:transition-colors" />
        <Panel id="panel-2" defaultSize="70%" minSize={PANEL_2_MIN_SIZE}>
          <div className="ml-2 flex h-full items-center justify-center rounded-lg bg-emerald-600 p-4 text-white shadow-lg">
            <span className="text-lg font-medium">Panel 2</span>
          </div>
        </Panel>
        <Separator className="w-0 relative data-[orientation=horizontal]:h-full before:absolute before:inset-y-0 before:w-1 before:left-0.5 before:bg-transparent data-[separator=hover]:before:bg-blue-500 data-[separator=active]:before:bg-blue-500 before:transition-colors" />
        <Panel
          id="panel-3"
          collapsible
          collapsedSize={0}
          defaultSize={0}
          minSize={PANEL_3_MIN_SIZE}
          panelRef={panel3Ref}
        >
          <div className="ml-2 flex h-full items-center justify-center rounded-lg bg-amber-500 p-4 text-white shadow-lg">
            <span className="text-lg font-medium">Panel 3</span>
          </div>
        </Panel>
        <Separator className="w-0 relative data-[orientation=horizontal]:h-full before:absolute before:inset-y-0 before:w-1 before:left-0.5 before:bg-transparent data-[separator=hover]:before:bg-blue-500 data-[separator=active]:before:bg-blue-500 before:transition-colors" />
        <Panel
          id="panel-4"
          collapsible
          collapsedSize={0}
          defaultSize={0}
          minSize={240}
          maxSize={400}
          panelRef={rightPanelRef}
        >
          <div className="ml-2 flex h-full items-center justify-center rounded-lg bg-rose-500 p-4 text-white shadow-lg">
            <span className="text-lg font-medium">Panel 4</span>
          </div>
        </Panel>
        </Group>

        {/* Fixed vertical button area */}
        <div className="flex w-8 flex-col items-center gap-1 bg-zinc-800 py-2">
          <button className="h-4 w-3 rounded-sm bg-zinc-600 hover:bg-blue-500" />
          <button className="h-4 w-3 rounded-sm bg-zinc-600 hover:bg-blue-500" />
          <button className="h-4 w-3 rounded-sm bg-zinc-600 hover:bg-blue-500" />
        </div>
      </div>
    </div>
  );
}

export default App;
