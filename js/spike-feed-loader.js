/* SPIKE feed boot loader — lifecycle is owned by the shared loader controller. */
(() => {
  const loader = document.getElementById("spike-feed-loader");
  if (!loader) return;
  const core = window.SpikeLoader;
  if (!core || typeof core.register !== "function") {
    // Fail safely if the shared runtime is unavailable; preserve a manual retry.
    const retry = document.getElementById("spikeFeedRetry");
    retry?.addEventListener("click", () => window.location.reload());
    window.SPIKE_HIDE_FEED_LOADER = () => {
      loader.classList.add("is-hidden");
      window.setTimeout(() => loader.remove(), 320);
    };
    window.SPIKE_FAIL_FEED_LOADER = (message) => {
      const title = document.getElementById("feedLoaderText");
      const subtitle = document.getElementById("feedLoaderSubtitle");
      const stage = document.getElementById("feedLoaderStage");
      const retry = document.getElementById("spikeFeedRetry");
      loader.classList.add("is-error");
      if (title) title.textContent = "Your feed is taking longer";
      if (subtitle) subtitle.textContent = message || "Check your connection and retry.";
      if (stage) stage.textContent = "NEEDS ATTENTION";
      if (retry) retry.hidden = false;
      return true;
    };
    return;
  }
  const controller = core.register(loader, {
    minVisibleMs: 250,
    stallMs: 6500,
    retry: "reload",
    hideClass: "is-hidden",
    retryElement: document.getElementById("spikeFeedRetry"),
    stallMessage: "This is taking longer than usual. Check your connection."
  });
  window.SPIKE_HIDE_FEED_LOADER = () => controller.hide();
  window.SPIKE_FAIL_FEED_LOADER = message => controller.fail(message, {
    title: "Your feed is taking longer",
    stage: "NEEDS ATTENTION"
  });
})();
