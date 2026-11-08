# Architecture boundaries

## Public content
Public UI components consume typed `ContentService` interfaces. Payload is an adapter; public components do not import Payload models directly unless isolated in the adapter.

## Business operations
`LeadService`, `PricingService`, `NotificationService` and `AuthorizationService` own business rules. CRM data and workflow should remain independently exportable if CMS changes.

## Media
Store binaries in object storage; CMS/DB store references, alt text, posters and metadata. Do not inline giant Base64 sources in HTML.

## Cross-cutting contracts
Stable identifiers, typed localized fields, publish states, audit metadata, server-checked authorization and consistent error boundaries. Record architectural changes as a decision before moving between phases.

