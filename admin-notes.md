# Admin Dashboard Notes

## Issues Found
1. The admin routing has a nesting issue - URL shows /admin/admin/news instead of /admin/news
   - The Admin page uses nested routing with `<Route path="/admin" nest>` in App.tsx
   - And the sidebar links go to /admin/news etc.
   - But the Switch inside Admin component also uses /admin/news paths
   - When nested, the base path /admin is already consumed, so child routes should be relative

2. Overview page was blank - the default /admin route doesn't render the overview content
   - Need to fix the routing in Admin.tsx to use relative paths when nested

## Fix needed
- Change Admin.tsx Switch routes to use relative paths (without /admin prefix)
- Or change App.tsx to not use nest
