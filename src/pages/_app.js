import "@/styles/globals.css";

import { NewDocumentProvider } from "../context/NewDocumentContext";

export default function App({ Component, pageProps }) {
  return (
    <NewDocumentProvider>
      <Component {...pageProps} />
    </NewDocumentProvider>
  );
}
