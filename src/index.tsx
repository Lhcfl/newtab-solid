import "uno.css";
import { render } from "solid-js/web";
import "solid-devtools";

import App from "./App";

const root = document.getElementById("root");

if (root != null) {
  render(() => <App />, root);
} else {
  throw new Error("Root element not found");
}
