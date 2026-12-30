import { GA_ID, PINTEREST_TAG_ID } from "@/lib/analytics";

// Loads GA4 and the Pinterest tag, except:
// - off the live domain, so local and preview visits stay out of the stats;
// - when the URL carries a sign-in token (password-reset and confirmation emails),
//   because both tags report the page's URL.
const script = `
(function () {
  if (!/(^|\\.)lumiereeast\\.com$/.test(location.hostname)) return;
  if (/access_token|refresh_token/.test(location.hash)) return;

  // Google tag (gtag.js)
  var g = document.createElement("script");
  g.async = true;
  g.src = "https://www.googletagmanager.com/gtag/js?id=${GA_ID}";
  document.head.appendChild(g);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  // Coming back from Stripe isn't a new visit: keep crediting the site that first sent them.
  var fromStripe = /^https:\\/\\/([^/]+\\.)?stripe\\.com(\\/|$)/.test(document.referrer);
  gtag("config", "${GA_ID}", fromStripe ? { ignore_referrer: "true" } : {});

  // Pinterest tag
  !function(e){if(!window.pintrk){window.pintrk=function(){
  window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var
  n=window.pintrk;n.queue=[],n.version="3.0";var
  t=document.createElement("script");t.async=!0,t.src=e;var
  r=document.getElementsByTagName("script")[0];
  r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");
  pintrk("load", "${PINTEREST_TAG_ID}");
  pintrk("page");
})();
`;

// A plain inline script (not next/script) so it's in the page source and runs before hydration.
export default function AnalyticsTags() {
  return <script id="analytics-tags" dangerouslySetInnerHTML={{ __html: script }} />;
}
