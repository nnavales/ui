import { mount } from "svelte";
import "../../../system/dist/ui-library.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("root")! });
