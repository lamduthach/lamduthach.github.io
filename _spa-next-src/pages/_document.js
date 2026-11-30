import { Html, Head, Main, NextScript } from 'next/document';

// GTM container shared with the rest of lamduthach.github.io. To change it,
// edit GTM_ID and run build.sh. The Mieruca tags (Optimize dev, Heatmap dev)
// are included at build time by build.sh (Jekyll include), not through GTM.
const GTM_ID = 'GTM-P8BL6SNQ';

const gtmSnippet =
  "window.dataLayer = window.dataLayer || [];" +
  "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':" +
  "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0]," +
  "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=" +
  "'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);" +
  "})(window,document,'script','dataLayer','" + GTM_ID + "');";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* GTM disabled temporarily
        <script dangerouslySetInnerHTML={{ __html: gtmSnippet }} />
        */}
      </Head>
      <body>
        {/* GTM disabled temporarily
        <noscript>
          <iframe
            src={'https://www.googletagmanager.com/ns.html?id=' + GTM_ID}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        */}
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
