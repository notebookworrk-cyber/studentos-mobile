import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Background matches tokens.background.stops[0] (dark mode) and app.json's
// backgroundColor, so the page paints the app color before React mounts.
const THEME_BG = '#1a1f3d';

const htmlStyles = `
html, body {
  height: 100%;
  background-color: ${THEME_BG};
}
body {
  overflow: hidden;
  overscroll-behavior: none;
}
#root {
  display: flex;
  height: 100%;
  flex: 1;
  background-color: ${THEME_BG};
}
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />

        {/* react-native-web recommended reset */}
        <ScrollViewStyleReset />

        <style dangerouslySetInnerHTML={{ __html: htmlStyles }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
