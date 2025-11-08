import React from "react";
import { Toaster } from "./components/Toast";
import { I18nProvider } from "./i18n";
import { ChatShell } from "./features/chat/ChatShell";

export default function App() {
  return (
    <>
      <I18nProvider>
        <ChatShell />
      </I18nProvider>
      <Toaster position="bottom-right" richColors />
    </>
  );
}
