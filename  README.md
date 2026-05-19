# 🦷 Emergency Dental of America - Core App Layer Architecture

Central engineering documentation ledger for child theme data-pipelines and async layout routing events.

## ⚙️ Asynchronous Transit Control Pipeline

To optimize site performance and protect page-speed metrics across our multi-location system, routing operations avoid traditional browser cycles:

1.  **Server Hook System:** `/snippets/ajax-routing.php` exposes localized endpoints mapped via `wp_ajax` action pipelines.
2.  **Client Transition Interface:** `/assets/js/ajax-router.js` interceptor engines process user navigation choices asynchronously.
3.  **Layout Mutation Point:** Elements requesting instant background content swops must look for and attach directly to the main DOM container ID: `#swup`.