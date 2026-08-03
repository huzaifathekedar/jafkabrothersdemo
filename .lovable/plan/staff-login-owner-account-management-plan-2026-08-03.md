# Staff login & owner account management plan

## How staff login works today

1. Go to `/auth` (linked as "Staff Login" in the site footer).
2. If no owner exists yet, the page switches to **Create owner account** mode. Enter email, password and full name to create the first owner.
3. If an owner already exists, the page shows **Staff sign in**. Enter the email and password to access `/admin`.
4. After signing in, the admin sidebar shows Dashboard, Products, Categories, Inquiries, Site settings, Content, Media and Staff.
5. `/admin/staff` lets an owner assign `owner`, `staff` or `dealer` roles to existing users, or remove non-owner roles.

## What is missing

There is currently no way to:
- Edit the signed-in owner's profile (full name, email, password).
- Delete a user account entirely (only roles can be removed).
- Transfer ownership to another user.
- Delete staff accounts from the admin panel.

## What we will build

### 1. Self-service account settings page
- New route `/admin/account` linked from the admin sidebar and header user menu.
- Form sections:
  - **Profile**: update full name (stored in `public.profiles`).
  - **Email**: update the auth email address.
  - **Password**: change password (requires current password confirmation).
- Uses `requireSupabaseAuth` server functions.

### 2. Enhanced staff management
- Extend `/admin/staff` with:
  - **Delete account** button for any non-owner user (removes the account from Supabase Auth and cascades to `profiles`/`user_roles`).
  - **Transfer ownership** flow: pick another user with a `staff` or `dealer` role, confirm, then remove `owner` from the current user and assign `owner` to the selected user.
  - Safeguard: block deletion or ownership transfer if it would leave zero owners.

### 3. Server-side functions
- Add to `src/lib/admin.functions.ts`:
  - `updateProfile` — update `full_name` in `public.profiles`.
  - `updateEmail` — call Supabase Auth Admin API to change the user's email.
  - `changePassword` — verify current password, then update to a new password.
  - `deleteUserAccount` — owner-only admin delete of another user account.
  - `transferOwnership` — owner-only role swap between two users.
- All privileged functions load `supabaseAdmin` inside the handler and verify the caller is an owner via `has_role` before proceeding.

### 4. UI/UX updates
- Add a user dropdown in the admin header with links to **Account settings** and **Sign out**.
- Add confirmation dialogs for destructive actions (delete account, transfer ownership).
- Show toasts for success and error states.

## Out of scope for this plan

- Public user registration (staff accounts are still created by an owner).
- Password reset via email is already available at `/reset-password`.
- Multi-language translations for the admin UI.

## Verification

- Sign in as owner, visit `/admin/account`, update name/email/password and confirm changes persist after re-login.
- Create a staff user, then delete the account from `/admin/staff` and confirm the user cannot sign in.
- Create a staff user, use transfer ownership, then confirm the old owner is demoted and the new owner has full access.
