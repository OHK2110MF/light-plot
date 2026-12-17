# Setting up your own copy

Light plot is a static site. It needs GitHub Pages to host it and a free [Supabase](https://supabase.com) project for sign-in and saved plots.

| File | What it is |
| --- | --- |
| `index.html` | The page, including its security policy |
| `app.js` | The app's code |
| `vendor/supabase-js-2.45.4.js` | Supabase's sign-in and database library. A copy is kept here so the site loads no scripts from other websites. |
| `config.js` | Your Supabase project URL and public key |
| `config.dev.example.js` | Template for `config.dev.js`, the settings a copy running on your own computer uses |
| `supabase.sql` | Database setup you run once |
| `supabase-limits.sql` | Storage limits you run once, after `supabase.sql` |
| `supabase-school-sharing.sql` | Optional: lets people at the same school see and copy each other's plots |

## 1. Supabase

1. Create a project at <https://supabase.com>.
2. In **SQL Editor** › **New query**, paste everything from `supabase.sql` and click **Run**. The script doesn't delete anything, and it's safe to run again.
   Then do the same with `supabase-limits.sql`. It caps each plot at about 1 MB and each account at 100 plots, so one account can't fill the database.
3. Copy these two values into `config.js`:
   - **Project Settings** › **Data API** › **Project URL**. Use only the part ending in `.supabase.co`.
   - **Project Settings** › **API Keys** › the **publishable** (or **anon**) key.

4. In `index.html`, find the `Content-Security-Policy` line near the top and change the address after `connect-src` to your Project URL. The page can only connect to the address listed there, so sign-in and saving fail until it matches.

   Only ever use the publishable or anon key. It's designed to be public, and the database rules keep each person's plots private. Never put the **secret** or **service_role** key in this site or anywhere public.

## 2. GitHub Pages

1. Create a public repository and upload `index.html`, `app.js`, `config.js`, the `vendor` folder, `supabase.sql`, `supabase-limits.sql`, `README.md` and `SETUP.md`.
2. Open **Settings** › **Pages**. Set **Deploy from a branch**, branch **main**, folder **/ (root)**, and click **Save**.

## 3. Tell Supabase the site's address

In **Authentication** › **URL Configuration**:

- set **Site URL** to your Pages address, for example `https://yourname.github.io/light-plot/`;
- add a **Redirect URL** of the same address followed by `**`.

## 4. Sign-in check (recommended)

This stops scripts from using your site to send floods of sign-in emails. It uses Cloudflare Turnstile, which is free and usually invisible to people. Do the steps **in this order**, or sign-in will stop working in between:

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Turnstile** › **Add widget**. Give it a name, add your Pages hostname (for example `yourname.github.io`), keep **Managed** mode, and create it. You get a **site key** and a **secret key**.
2. Put the **site key** in `config.js` as `turnstileSiteKey`, commit it, and wait for the site to update (about a minute). The site key is public; the secret key is not.
3. Open the site and click **Sign in**. You should see the check under the email box.
4. In Supabase, open **Authentication** › **Attack Protection**, turn on **CAPTCHA protection**, choose **Turnstile**, paste the **secret key**, and save.

To turn it off again, do it the other way round: switch it off in Supabase first, then empty `turnstileSiteKey`.

## 5. School sharing (optional)

People who sign in with an email at a listed school domain can see and copy the plots their schoolmates have shared (each plot has a **Visible to everyone at @school** switch, on by default). Only the owner can change or delete a plot. Addresses at unlisted domains, such as gmail.com, share nothing.

1. In **SQL Editor** › **New query**, run `supabase-school-sharing.sql`. It lists `saes.org` to begin with; edit that line first if your school's domain is different.
2. To add another school later, run `insert into public.school_domains values ('otherschool.org');`

Schoolmates see each other's email addresses next to shared plots.

## 6. A test database for working on the site (optional)

A copy of the site running on your own computer (`localhost`, or the file opened directly) never uses the real database. It loads `config.dev.js` instead, and if that file is missing, sign-in is simply off for the local copy. To test sign-in and saving locally:

1. Create a second free Supabase project, for example `light-plot-test`. Run `supabase.sql` and then `supabase-limits.sql` in it, as in step 1.
2. In that project's **Authentication** › **URL Configuration**, set **Site URL** to `http://localhost:8766/` and add a **Redirect URL** of `http://localhost:8766/**`.
3. Copy `config.dev.example.js` to `config.dev.js` and fill in the **test** project's URL and publishable key. Git ignores this file, so it is never uploaded.
4. In `index.html`, add the test project's URL to `connect-src` in the Content-Security-Policy line, after the real one, separated by a space. Without it the browser blocks the local copy from reaching the test project.

Keep `localhost` out of the **real** project's Redirect URLs, so a sign-in link from the real site can never send someone to a copy on a computer.

## Options

- **More sign-in emails.** Supabase's built-in email only sends a few sign-in links per hour for the whole project. For a class, either turn on Google sign-in (**Authentication** › **Sign In / Providers** › **Google**, then set `google: true` in `config.js`), or connect your own email service under **Authentication** › **Emails** › **SMTP Settings**.
- **School accounts only.** Set `allowedDomain` in `config.js`, then run the optional lines at the bottom of `supabase.sql` with your domain filled in. The database rule is what actually enforces this.
- **Updating the site.** Replace `index.html` and `app.js` in the repository. Saved plots aren't affected.
- **Upgrading the Supabase library.** Download the new version's `dist/umd/supabase.js` from npm (for example from `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@<version>/dist/umd/supabase.js`), save it in `vendor/` with the version in its name, and change the `<script src="vendor/…">` line in `index.html` to match. Test signing in before you rely on it.
