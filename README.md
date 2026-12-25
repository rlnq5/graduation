# Graduation Gift Stage

A bilingual, responsive graduation-gift experience. Public visitors can see gift designs; names and messages are stored separately and protected by Supabase Row Level Security until the configured unlock date.

## Run the preview

Open `index.html` through a local static server (for example `python3 -m http.server 8000`) and visit `http://localhost:8000`. Without Supabase configuration, the page runs in preview mode so you can explore the design flow, but submissions are blocked and admin login is unavailable. This mode is for visual testing, not secure multi-visitor use.

## Publish on GitHub Pages

In the repository settings, open **Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. GitHub will publish the static site at `https://<owner>.github.io/<repository>/`.

## Connect Supabase

1. Create a Supabase project and apply `supabase/migrations/20261225000000_graduation_gifts.sql`.
2. The migration seeds June 25, 2027 UTC (midnight UTC) as the unlock date. Adjust the time if needed in the singleton `graduation_settings` row.
3. Create the graduate's Supabase Auth user. Add their UUID to `public.graduate_admins` using a trusted SQL editor/service-role context. Never expose the service-role key in the browser.
4. Deploy `supabase/functions/submit-gift` and configure its secrets:

   ```sh
   supabase secrets set GIFT_HASH_SECRET="$(openssl rand -hex 32)"
   supabase secrets set NOTIFICATION_WEBHOOK_URL="https://your-private-webhook-url"
   supabase functions deploy submit-gift
   ```

   The deployed Edge Function receives `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from Supabase. The webhook receives only the fixed notification text, never names or messages.
5. Before `app.js`, add the public project URL and anon key to `index.html` (the anon key is designed to be public):

   ```html
   <script>
     window.GRADUATION_CONFIG = {
       supabaseUrl: "https://YOUR_PROJECT.supabase.co",
       supabaseAnonKey: "YOUR_PUBLIC_ANON_KEY"
     };
   </script>
   <script type="module" src="./app.js"></script>
   ```

### GitHub sign-in for the graduate

The graduate login offers GitHub OAuth as well as email/password. In Supabase, enable the GitHub Auth provider and configure its callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) in the GitHub OAuth app. Add the deployed GitHub Pages URL to Supabase's allowed redirect URLs. After the graduate signs in with GitHub once, allow only the graduate's auth user in `graduate_admins`; for this deployment, verify the GitHub username is `rlnq5` before adding the matching UUID:

```sql
select id, raw_user_meta_data ->> 'user_name' as github_username
from auth.users
where raw_app_meta_data ->> 'provider' = 'github';
```

Insert only the verified graduate UUID into `public.graduate_admins`. Do not authorize users based on editable profile metadata inside client code.

The database permits public reads of gift styling only. Secret rows can be selected only by the authenticated graduate after the database timestamp reaches `unlock_at`; the browser countdown is informational and is not a security control. Gift submissions are atomic, and the Edge Function stores HMACs (not raw IP addresses or browser tokens) for duplicate checks. The local browser marker is a convenience; resetting storage or changing browsers can bypass it, while the server-side token/IP uniqueness constraints provide the actual enforcement.
