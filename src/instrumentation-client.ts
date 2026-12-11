// Live edit. In DEVELOPMENT, inside an iframe, when the platform asks for it with
// `?imagine_edit=1`, load the editor overlay so the user can click an element in the preview and
// change it in place. It is never part of a production build (`NODE_ENV` is inlined, so this whole
// block is removed from the published site) and it does nothing outside an iframe.
//
// The overlay finds elements by their `data-eid` attribute. Keep those attributes on the elements
// they came from: an element without one cannot be selected. Do not delete this file.
// Contract: docs/design-build/LIVE_EDIT.md in charon-make.
if (process.env.NODE_ENV === "development" && typeof window !== "undefined" && window.parent !== window) {
  try {
    const wants = new URLSearchParams(window.location.search).get("imagine_edit") === "1";
    // The query string is gone after the first client-side navigation, so remember the request.
    if (wants) window.sessionStorage.setItem("imagine_edit", "1");
    if (wants || window.sessionStorage.getItem("imagine_edit") === "1") {
      const script = document.createElement("script");
      script.src = "/__imagine/edit-overlay.js";
      script.async = true;
      document.head.appendChild(script);
    }
  } catch {
    // Storage can be blocked inside a cross-site iframe; live edit is then simply off.
  }
}
