# Dependency Updates Needed

## Problematic Transitive Dependencies
- `inflight@1.0.6`: This module is not supported and leaks memory
- `rimraf@2.7.1`: Rimraf versions prior to v4 are no longer supported
- `glob@7.2.3`: Glob versions prior to v9 are no longer supported
- `sourcemap-codec@1.4.8`: Use @jridgewell/sourcemap-codec instead
- `fstream@1.0.12`: This package is no longer supported

## Dependencies to Update

### Build Tools
- `@vitejs/plugin-legacy` (current: 7.0.0)
- `husky` (current: 8.0.3)

### Testing Tools
- `jest` and related packages
- `@testing-library/react`

### UI Libraries
- `@mui/material` and `@mui/icons-material`
- `@radix-ui/react-*` components

### Other
- `@supabase/supabase-js`
- `react` and `react-dom`

## Action Plan
1. Update major dependencies to latest versions
2. Check for transitive dependencies causing issues
3. Consider replacing deprecated packages with modern alternatives
4. Clean and reinstall node_modules after updates
