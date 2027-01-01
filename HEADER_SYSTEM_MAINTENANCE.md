# SPIKE Header System — maintenance guide

The 19 registered primary headers are now stored in one place: `js/spike-header-templates.js`.
Each page contains only a `<spike-header data-spike-template="page.html"></spike-header>` mount.
The synchronous template loader is intentionally placed in the document head so the custom
Element replaces its mount while the HTML parser reaches it. Existing page scripts therefore
still find the original header IDs and controls when they execute.

## Where to make changes

- **Header markup, labels, buttons and IDs:** edit the matching entry in `js/spike-header-templates.js`.
- **Which header belongs to a page:** edit `js/spike-header-config.js`.
- **Shared dimensions, positioning, safe areas and responsive styling:** edit `css/spike-header-system.css`.
- **Shared behaviour and lifecycle:** edit `js/spike-header.js`.
- **Regression coverage:** run `npm test`.

Do not add another primary header directly to a page. Add its markup to the central template map,
add a page registration, and place one mount in that page. Modal, editor, camera, scanner and
fullscreen headers are feature-local and must remain outside the primary-header registry.

The loader uses a small synchronous script to guarantee that primary header DOM exists before
legacy inline page scripts run. Keep the loader lightweight and do not move it to `defer` without
first migrating every dependent page script to a safe post-mount lifecycle.
