import { Avatar, ListItemAvatar, Menu, MenuItem } from "@suid/material";
import { For, Match, Switch } from "solid-js";
import { iconURL } from "@/utils/bookmarks";
import { useQuerySignal } from "@/utils/use-query-signal";

export const TopSites = (props: {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose?: () => void;
}) => {
  const { data, isLoading, isError } = useQuerySignal(() => ({
    queryKey: ["top-sites"],
    queryFn: () => chrome.topSites.get(),
  }));

  return (
    <Menu {...props}>
      <Switch>
        <Match when={isLoading()}>Loading...</Match>
        <Match when={isError()}>Error loading top sites</Match>
        <Match when={data()}>
          <For each={data()}>
            {(site) => (
              <MenuItem component="a" href={site.url}>
                <ListItemAvatar>
                  <Avatar src={iconURL(site.url)} class="w-6! h-6!" />
                </ListItemAvatar>
                {site.title || site.url}
              </MenuItem>
            )}
          </For>
        </Match>
      </Switch>
    </Menu>
  );
};
