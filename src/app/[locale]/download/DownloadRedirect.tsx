"use client";

import { useEffect } from "react";
import { crawlerUserAgentPattern } from "@/lib/locale-redirect";
import { mobileStoreUrl } from "@/lib/site";

export function DownloadRedirect() {
  useEffect(() => {
    const { userAgent, maxTouchPoints } = navigator;
    if (new RegExp(crawlerUserAgentPattern, "i").test(userAgent)) return;

    const url = mobileStoreUrl(userAgent, maxTouchPoints);
    if (url) window.location.replace(url);
  }, []);

  return null;
}
