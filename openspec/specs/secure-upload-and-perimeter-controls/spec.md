# Secure Upload and Perimeter Controls Specification

## Purpose

Define stricter upload admission and narrower cross-origin trust for the remediation scope.

## Requirements

### Requirement: Approved-Origin Perimeter

The system MUST restrict credentialed cross-origin access to explicitly approved origins. It MUST NOT trust arbitrary anonymous `trycloudflare.com` or `cloudflareaccess.com` subdomains, and any Cloudflare exception SHALL be limited to an explicitly approved fixed origin or removed entirely.

#### Scenario: Anonymous tunnel origin denied

- GIVEN a request arrives from a random Cloudflare tunnel origin not explicitly approved
- WHEN cross-origin access is evaluated
- THEN the origin is rejected
- AND credentialed browser access is not granted to that origin

#### Scenario: Approved origin allowed

- GIVEN a request arrives from an origin listed or explicitly approved by policy
- WHEN cross-origin access is evaluated
- THEN the origin is allowed
- AND the approved caller can continue using the API normally

### Requirement: Configuration-Driven Production Origins

Production-origin trust SHALL be controlled by deployment configuration rather than hardcoded production hostnames. Local development fallbacks MAY remain available when explicit origin configuration is absent.

#### Scenario: Production origin set by configuration

- GIVEN deployment origin configuration includes the approved production frontend
- WHEN the backend evaluates that origin
- THEN the request is allowed according to configuration
- AND code changes are not required merely to change production hostnames

#### Scenario: Local fallback preserved

- GIVEN explicit production-origin configuration is absent in a local environment
- WHEN a supported local development origin is used
- THEN development access continues to work
- AND the fallback does not broaden production trust silently

### Requirement: Pre-Parse XLSX Admission Control

The system MUST reject uploads that are not real `.xlsx` files before spreadsheet parsing begins, and it SHALL return a clear client-facing invalid-file response instead of an opaque server failure. Valid `.xlsx` uploads MUST remain processable.

#### Scenario: Invalid spreadsheet upload rejected early

- GIVEN an uploaded file has the wrong type or extension for `.xlsx`
- WHEN upload admission is evaluated
- THEN the file is rejected before spreadsheet parsing starts
- AND the client receives a clear invalid-file error

#### Scenario: Valid spreadsheet upload accepted

- GIVEN an uploaded file is a valid `.xlsx` input within allowed size limits
- WHEN upload admission is evaluated
- THEN the file is accepted for normal processing
- AND existing import behavior remains available
