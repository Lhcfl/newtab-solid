import { Popover, Typography } from "@suid/material";
import { children, createSignal, type JSXElement } from "solid-js";

export const Tooltip = (props: { title: string; children: JSXElement }) => {
  const [open, setOpen] = createSignal(false);
  const safeChildren = children(() => props.children);
  const [anchorEl, setAnchorEl] = createSignal<HTMLElement | null>(null);

  let mouseEntering = false;

  async function handleMouseEnter() {
    mouseEntering = true;
    await new Promise((r) => setTimeout(r, 500));
    setOpen(mouseEntering);
  }

  async function handleMouseLeave() {
    mouseEntering = false;
    await new Promise((r) => setTimeout(r, 500));
    setOpen(mouseEntering);
  }

  return (
    <>
      <div
        aria-owns={open() ? "mouse-over-popover" : undefined}
        aria-haspopup="true"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        ref={setAnchorEl}
        role="tooltip"
      >
        {safeChildren()}
      </div>
      <Popover
        open={open()}
        anchorEl={anchorEl()}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        onClose={() => setOpen(false)}
        id="mouse-over-popover"
        disableRestoreFocus
      >
        <Typography>{props.title}</Typography>
      </Popover>
    </>
  );
};
