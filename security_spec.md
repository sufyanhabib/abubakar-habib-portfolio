# Firestore Security Rules — Current Behavior

This document describes the behavior implemented in `firestore.rules`. The rules are the authorization source of truth; frontend checks and UI visibility are not security controls.

## Identity and administrator model

- A verified Firebase user is authenticated and has `request.auth.token.email_verified == true`.
- An administrator is either the verified bootstrap account `sufyanhabib80@gmail.com` or a verified user whose UID has a document in `/admins/{uid}`.
- Clients may read only their own admin-registry document. Client-side creation, update, deletion, and collection listing of `/admins` are denied.
- All paths not explicitly granted below are denied by the catch-all rule.

## Collection permissions

| Collection | Read/list | Create | Update | Delete |
|---|---|---|---|---|
| `/users/{uid}` | Verified owner or admin may get; list denied | Verified owner, strict profile schema | Owner may change only display name/photo and update timestamp | Admin only |
| `/contactMessages/{id}` | Admin only | Public, strict schema; `senderUid` is optional, but when supplied it must match the verified caller | Admin only; sender and message fields are immutable | Admin only |
| `/admins/{uid}` | Verified owner may get own registry record; list denied | Denied | Denied | Denied |
| `/articleStats/{articleId}` | Public | Public, constrained initial counters | Public +1 view/like actions; verified-user unlike; admin repair override | Admin only |
| `/articleLikes/{articleId}__{uid}` | Verified owner or admin may get; verified users may list their own records | Verified owner, deterministic ID | Denied | Verified owner only |
| `/userBookmarks/{uid}__{articleId}` | Verified owner only; verified users may list their own records | Verified owner, deterministic ID | Denied | Verified owner only |
| `/articleComments/{id}` | Public | Verified user with a matching profile; author UID must match caller | Denied | Author or admin |
| `/projects/{id}` | Published records are public; admin may list/get drafts | Admin only | Admin only | Admin only |
| `/articles/{id}` | Published records are public; admin may list/get drafts | Admin only | Admin only | Admin only |

## Validation and integrity controls

- Document IDs and user-controlled strings have explicit size and format limits.
- User profile identity fields and contact-message sender/content fields cannot be overwritten through the allowed update paths.
- Contact messages must start with status `new`; creation timestamps must be server timestamps.
- Article likes and bookmarks use deterministic document IDs to prevent duplicate records per verified user.
- CMS content is schema-validated and timestamps are checked against server request time.
- The admin registry cannot be modified by browser clients.

## Important operational limitations

1. **Public counters are not abuse-proof analytics.** The rules constrain individual counter updates to small increments, but anonymous clients can still automate requests. Client-side session storage or local storage does not provide server-side rate limiting. Consider Firebase App Check and, for trustworthy analytics, a server-authoritative counting path.
2. **Public contact submission can be spammed.** The rules intentionally allow contact creation without sign-in when `senderUid` is omitted. Schema validation is not a rate limiter. Add App Check and a server-side abuse-control strategy before treating this as a production messaging boundary.
3. **Client configuration is public.** Firebase web config and `VITE_` variables are delivered to the browser. Keep private service credentials server-side and configure Firebase API-key restrictions and Firestore rules.
4. **Security tests are not currently executable.** `firestore.rules.test.ts` exports scenario data only. The repository does not currently define a test script or include a Firestore Emulator rules-test harness. The scenarios must not be treated as proof that rules pass.
5. **App Check is not initialized in the inspected client code.** The Firebase config's `recaptchaSiteKey` is empty. Configure and enforce App Check separately after registering the relevant web app/provider.

## Change checklist

For changes to authentication, admin roles, public writes, or collection access:

1. Update this document alongside `firestore.rules`.
2. Add emulator-backed positive and negative rules tests.
3. Verify both bootstrap and registry-admin behavior.
4. Confirm public queries include the filters required by Firestore rules.
5. Deploy rules and verify the production Firebase project separately.
