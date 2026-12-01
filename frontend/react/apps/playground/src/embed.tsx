import { createRoot } from "react-dom/client";
import { EdulingChatbot } from "@eduling/chatbot";
import widgetStyles from "@eduling/chatbot/styles.css?inline";

const script = document.currentScript;
const apiBaseUrl = script instanceof HTMLScriptElement
  ? script.dataset.apiBaseUrl?.trim()
  : undefined;

if (!apiBaseUrl) {
  console.error("Eduling AI requires a data-api-base-url on its embed script.");
} else if (!document.getElementById("eduling-chatbot-embed")) {
  const host = document.createElement("div");
  host.id = "eduling-chatbot-embed";
  document.body.append(host);

  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  if (script instanceof HTMLScriptElement && script.nonce) style.nonce = script.nonce;
  style.textContent = widgetStyles;
  const mount = document.createElement("div");
  shadow.append(style, mount);
  createRoot(mount).render(
    <EdulingChatbot apiBaseUrl={apiBaseUrl} storageKey="eduling-chatbot:wix:v1" />,
  );
}
