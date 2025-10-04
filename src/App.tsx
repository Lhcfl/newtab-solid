import type { Component } from "solid-js";
import "@/assets/base.css";
import { CssBaseline, createTheme, ThemeProvider } from "@suid/material";
import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import { Main } from "@/components/Main";

const theme = createTheme({
  palette: {
    mode: "dark",
  },
});

const client = new QueryClient();

async function invalidateAllBookmarks() {
  await new Promise((r) => setTimeout(r, 100));
  client.invalidateQueries();
}

chrome.bookmarks.onChanged.addListener(() => {
  invalidateAllBookmarks();
});
chrome.bookmarks.onCreated.addListener(() => {
  invalidateAllBookmarks();
});
chrome.bookmarks.onMoved.addListener(() => {
  invalidateAllBookmarks();
});
chrome.bookmarks.onChildrenReordered.addListener(() => {
  invalidateAllBookmarks();
});
chrome.bookmarks.onRemoved.addListener(() => {
  invalidateAllBookmarks();
});

const App: Component = () => {
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Main />
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
